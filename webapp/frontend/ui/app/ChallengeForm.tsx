'use client';

import { requestJson } from '@/api/api';
import { getChallenge, saveChallenge, type Challenge, type ChallengeQuestionType } from '@/api/challengesService';
import { useCallback, useEffect, useId, useRef, useState, type SubmitEvent } from 'react';
import { WorldMap, type WorldMapClickEvent, type WorldMapRefHandle } from '@meridiani/components';
import { LngLat as MapLngLat, type Marker } from 'maplibre-gl';
import { useGeoLayer } from '@/stores/geoJsonDataStore';
import styles from './ChallengeForm.module.css';
import { gameText } from './gameText';

type QuestionType = ChallengeQuestionType;

const isQuestionType = (value: string): value is QuestionType =>
  value === 'map_click' || value === 'choice' || value === 'text';

type GeoObject = { id: string; name: string };
type MapSelection = { questionId: number; purpose: 'target' | 'context' };
type Coordinates = { lng: number; lat: number };

type ChallengeFormProps = {
  challengeId?: string;
  onSaved?: () => void;
};

const isGeoObject = (value: unknown): value is GeoObject =>
  typeof value === 'object' &&
  value !== null &&
  'id' in value &&
  typeof value.id === 'string' &&
  'name' in value &&
  typeof value.name === 'string';

const getGeoObjects = async (search: string): Promise<GeoObject[]> => {
  const query = new URLSearchParams({ search });
  const data = await requestJson(`/challenges/geo-objects?${query}`);
  if (!Array.isArray(data) || !data.every(isGeoObject)) {
    throw new TypeError('Invalid geographic objects returned by the API');
  }
  return data;
};

const getGeoObjectsAt = async (coordinates: Coordinates): Promise<GeoObject[]> => {
  const query = new URLSearchParams({
    lng: String(coordinates.lng),
    lat: String(coordinates.lat),
  });
  const data = await requestJson(`/challenges/geo-objects/at?${query}`);
  if (!Array.isArray(data) || !data.every(isGeoObject)) {
    throw new TypeError('Invalid geographic objects returned by the API');
  }
  return data;
};

type QuestionDraft = {
  id: number;
  type: QuestionType;
  prompt: string;
  hint: string;
  fact: string;
  options: string[];
  correctOption: number;
  acceptedAnswers: string[];
  lat: string;
  lng: string;
  mapContextGeoObjectId: string | null;
  mapContextName: string;
  targetGeoObjectId: string | null;
  contextSearch: string;
  contextResults: GeoObject[];
  contextLoading: boolean;
  contextError: string | null;
};

const createQuestion = (id: number): QuestionDraft => ({
  id,
  type: 'choice',
  prompt: '',
  hint: '',
  fact: '',
  options: ['', '', '', ''],
  correctOption: 0,
  acceptedAnswers: [''],
  lat: '',
  lng: '',
  mapContextGeoObjectId: null,
  mapContextName: '',
  targetGeoObjectId: null,
  contextSearch: '',
  contextResults: [],
  contextLoading: false,
  contextError: null,
});

function ChallengeForm({ challengeId, onSaved }: ChallengeFormProps) {
  const id = useId();
  const nextQuestionId = useRef(1);
  const mapRef = useRef<WorldMapRefHandle>(null);
  const selectedMarker = useRef<Marker | null>(null);
  const contextLookupId = useRef(0);
  const { data: geojson, status: mapStatus, error: mapLoadError } = useGeoLayer('countries');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [questions, setQuestions] = useState<QuestionDraft[]>([createQuestion(0)]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(Boolean(challengeId));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mapSelection, setMapSelection] = useState<MapSelection | null>(null);
  const [pickedCoordinates, setPickedCoordinates] = useState<Coordinates | null>(null);
  const [pickedContext, setPickedContext] = useState<GeoObject | null>(null);
  const [pickerError, setPickerError] = useState<string | null>(null);
  const [isResolvingContext, setIsResolvingContext] = useState(false);

  const loadDraft = useCallback((challenge: Challenge) => {
    setTitle(challenge.title);
    setDescription(challenge.description);
    setIsPublic(challenge.isPublic);
    setQuestions(
      challenge.questions.map((question, index) => {
        const draft = createQuestion(index);
        const correctOption = question.options.findIndex((option) => option.isCorrect);
        return {
          ...draft,
          type: question.type,
          prompt: question.prompt,
          hint: question.hint,
          fact: question.fact,
          options:
            question.options.length > 0
              ? question.options.map((option) => option.value)
              : ['', ''],
          correctOption: correctOption >= 0 ? correctOption : 0,
          acceptedAnswers:
            question.acceptedAnswers.length > 0 ? question.acceptedAnswers : [''],
          lat: question.target ? String(question.target.lat) : '',
          lng: question.target ? String(question.target.lng) : '',
          mapContextGeoObjectId: question.mapContextGeoObjectId,
          mapContextName: question.mapContextName ?? question.mapContextGeoObjectId ?? '',
          targetGeoObjectId: question.targetGeoObjectId,
        };
      }),
    );
    nextQuestionId.current = challenge.questions.length;
  }, []);

  useEffect(() => {
    if (!challengeId) return;
    let active = true;
    getChallenge(challengeId)
      .then((challenge) => {
        if (active) {
          loadDraft(challenge);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(error instanceof Error ? error.message : gameText.errors.unknown);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [challengeId, loadDraft]);

  const updateQuestion = (questionId: number, update: (question: QuestionDraft) => QuestionDraft) => {
    setQuestions((current) =>
      current.map((question) => (question.id === questionId ? update(question) : question)),
    );
  };

  const addQuestion = () => {
    const question = createQuestion(nextQuestionId.current++);
    setQuestions((current) => [...current, question]);
  };

  const openMapPicker = (questionId: number, purpose: MapSelection['purpose']) => {
    contextLookupId.current += 1;
    setMapSelection({ questionId, purpose });
    setPickedCoordinates(null);
    setPickedContext(null);
    setPickerError(null);
    setIsResolvingContext(false);
    selectedMarker.current = null;
  };

  const closeMapPicker = () => {
    contextLookupId.current += 1;
    setMapSelection(null);
    setPickedCoordinates(null);
    setPickedContext(null);
    setPickerError(null);
    setIsResolvingContext(false);
    selectedMarker.current = null;
  };

  const markMapLocation = (coordinates: Coordinates) => {
    if (selectedMarker.current) {
      mapRef.current?.remove(selectedMarker.current);
    }
    selectedMarker.current = mapRef.current?.addMarker(new MapLngLat(coordinates.lng, coordinates.lat)) ?? null;
  };

  const selectMapLocation = async (data: WorldMapClickEvent) => {
    if (!mapSelection) return;
    const coordinates = { lng: data.lngLat.lng, lat: data.lngLat.lat };
    markMapLocation(coordinates);

    if (mapSelection.purpose === 'target') {
      setPickedCoordinates(coordinates);
      setPickerError(null);
      return;
    }

    const lookupId = ++contextLookupId.current;
    setIsResolvingContext(true);
    setPickerError(null);
    try {
      const results = await getGeoObjectsAt(coordinates);
      if (lookupId !== contextLookupId.current) return;
      if (results.length === 0) {
        setPickerError(gameText.challengeCreator.mapContextNotFound);
        setPickedContext(null);
        return;
      }
      setPickedContext(results[0]);
    } catch (searchError) {
      if (lookupId !== contextLookupId.current) return;
      setPickerError(searchError instanceof Error ? searchError.message : gameText.errors.unknown);
      setPickedContext(null);
    } finally {
      if (lookupId === contextLookupId.current) {
        setIsResolvingContext(false);
      }
    }
  };

  const applyMapSelection = () => {
    if (!mapSelection) return;
    if (mapSelection.purpose === 'target' && pickedCoordinates) {
      updateQuestion(mapSelection.questionId, (question) => ({
        ...question,
        lat: String(pickedCoordinates.lat),
        lng: String(pickedCoordinates.lng),
        targetGeoObjectId: null,
      }));
    } else if (mapSelection.purpose === 'context' && pickedContext) {
      updateQuestion(mapSelection.questionId, (question) => ({
        ...question,
        mapContextGeoObjectId: pickedContext.id,
        mapContextName: pickedContext.name,
        contextSearch: '',
        contextResults: [],
        contextError: null,
      }));
    }
    closeMapPicker();
  };

  const searchContext = async (questionId: number, search: string) => {
    const trimmedSearch = search.trim();
    if (!trimmedSearch) return;
    updateQuestion(questionId, (question) => ({ ...question, contextLoading: true, contextError: null }));
    try {
      const results = await getGeoObjects(trimmedSearch);
      updateQuestion(questionId, (question) => ({
        ...question,
        contextResults: results,
        contextError: results.length === 0 ? gameText.challengeCreator.noContextResults : null,
      }));
    } catch (searchError) {
      updateQuestion(questionId, (question) => ({
        ...question,
        contextError: searchError instanceof Error ? searchError.message : gameText.errors.unknown,
      }));
    } finally {
      updateQuestion(questionId, (question) => ({ ...question, contextLoading: false }));
    }
  };

  const selectContext = (questionId: number, object: GeoObject) => {
    updateQuestion(questionId, (question) => ({
      ...question,
      mapContextGeoObjectId: object.id,
      mapContextName: object.name,
      contextSearch: '',
      contextResults: [],
      contextError: null,
    }));
  };

  const clearContext = (questionId: number) => {
    updateQuestion(questionId, (question) => ({
      ...question,
      mapContextGeoObjectId: null,
      mapContextName: '',
      contextSearch: '',
      contextResults: [],
      contextError: null,
    }));
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setIsPublic(false);
    setQuestions([createQuestion(nextQuestionId.current++)]);
    setSaved(false);
    setError(null);
  };

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError(null);

    const challengeQuestions = questions.map((question) => {
      const common = {
        prompt: question.prompt.trim(),
        hint: question.hint.trim(),
        fact: question.fact.trim(),
        mapContextGeoObjectId: question.mapContextGeoObjectId,
      };

      if (question.type === 'map_click') {
        return {
          ...common,
          type: question.type,
          targetGeoObjectId: question.targetGeoObjectId,
          target: { lng: Number(question.lng), lat: Number(question.lat) },
        };
      }

      if (question.type === 'choice') {
        return {
          ...common,
          type: question.type,
          options: question.options.map((value, index) => ({
            value: value.trim(),
            isCorrect: index === question.correctOption,
          })),
        };
      }

      return {
        ...common,
        type: question.type,
        acceptedAnswers: question.acceptedAnswers.map((answer) => answer.trim()),
      };
    });

    try {
      await saveChallenge(
        { title: title.trim(), description: description.trim(), isPublic, questions: challengeQuestions },
        challengeId,
      );
      setSaved(true);
      onSaved?.();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : gameText.errors.unknown);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <p className={styles.helper} role="status">{gameText.challengeCreator.loading}</p>;
  }

  if (loadError) {
    return <p className={styles.error} role="alert">{gameText.challengeCreator.loadError(loadError)}</p>;
  }

  if (mapSelection) {
    const isTargetSelection = mapSelection.purpose === 'target';
    const hasSelection = isTargetSelection ? pickedCoordinates !== null : pickedContext !== null;

    return (
      <section className={styles.picker} aria-labelledby={`${id}-map-picker-title`}>
        <div className={styles.pickerHeader}>
          <div>
            <p className={styles.pickerEyebrow}>{gameText.challengeCreator.mapPickerEyebrow}</p>
            <h2 id={`${id}-map-picker-title`}>
              {isTargetSelection
                ? gameText.challengeCreator.mapTargetTitle
                : gameText.challengeCreator.mapContextTitle}
            </h2>
            <p>{isTargetSelection
              ? gameText.challengeCreator.mapTargetDescription
              : gameText.challengeCreator.mapContextDescription}
            </p>
          </div>
          <button type="button" className={styles.pickerBack} onClick={closeMapPicker}>
            {gameText.challengeCreator.backToQuestion}
          </button>
        </div>

        {mapStatus === 'ready' ? (
          <div className={styles.pickerMapFrame}>
            <WorldMap
              ref={mapRef}
              className={styles.pickerMap}
              geojson={geojson}
              display={{ country: true, city: true, navigation: true }}
              onClick={(event) => void selectMapLocation(event)}
              aria-label={gameText.challengeCreator.mapPickerLabel}
            />
          </div>
        ) : mapStatus === 'error' ? (
          <p className={styles.error} role="alert">
            {gameText.challengeCreator.mapLoadError(mapLoadError ?? gameText.errors.unknown)}
          </p>
        ) : (
          <p className={styles.mapLoading} role="status">{gameText.challengeCreator.mapLoading}</p>
        )}

        {pickerError && <p className={styles.error} role="alert">{pickerError}</p>}
        {isResolvingContext && (
          <p className={styles.mapLoading} role="status">{gameText.challengeCreator.resolvingMapContext}</p>
        )}
        {pickedCoordinates && (
          <p className={styles.pickedLocation} role="status">
            {gameText.challengeCreator.selectedCoordinates(
              pickedCoordinates.lat.toFixed(5),
              pickedCoordinates.lng.toFixed(5),
            )}
          </p>
        )}
        {pickedContext && (
          <p className={styles.pickedLocation} role="status">
            {gameText.challengeCreator.selectedContext(pickedContext.name)}
          </p>
        )}

        <div className={styles.pickerFooter}>
          <button type="button" className={styles.pickerCancel} onClick={closeMapPicker}>
            {gameText.challengeCreator.cancelMapSelection}
          </button>
          <button
            type="button"
            className={styles.submit}
            disabled={!hasSelection || isResolvingContext}
            onClick={applyMapSelection}
          >
            {gameText.challengeCreator.useMapSelection}
          </button>
        </div>
      </section>
    );
  }

  if (saved) {
    return (
      <div className={styles.success} role="status">
        <span className={styles.successIcon} aria-hidden="true">✓</span>
        <h2>{gameText.challengeCreator.savedTitle}</h2>
        <p>{gameText.challengeCreator.savedDescription}</p>
        <button type="button" className={styles.submit} onClick={resetForm}>
          {gameText.challengeCreator.createAnother}
        </button>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={(event) => void submit(event)}>
      <section className={styles.basics} aria-labelledby={`${id}-basics`}>
        <div className={styles.sectionHeading}>
          <span className={styles.step}>01</span>
          <div>
            <h2 id={`${id}-basics`}>{gameText.challengeCreator.basicsTitle}</h2>
            <p>{gameText.challengeCreator.basicsDescription}</p>
          </div>
        </div>
        <div className={styles.fields}>
          <div className={styles.field}>
            <label htmlFor={`${id}-title`}>{gameText.challengeCreator.titleLabel}</label>
            <input
              id={`${id}-title`}
              className={styles.input}
              type="text"
              maxLength={120}
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={gameText.challengeCreator.titlePlaceholder}
            />
            <span className={styles.counter}>{title.length}/120</span>
          </div>
          <div className={styles.field}>
            <label htmlFor={`${id}-description`}>{gameText.challengeCreator.descriptionLabel}</label>
            <textarea
              id={`${id}-description`}
              className={styles.textarea}
              maxLength={5000}
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder={gameText.challengeCreator.descriptionPlaceholder}
            />
          </div>
          <div className={styles.visibilityField}>
            <div>
              <p className={styles.visibilityTitle}>{gameText.challengeCreator.visibilityLabel}</p>
              <p className={styles.helper}>
                {isPublic
                  ? gameText.challengeCreator.publicDescription
                  : gameText.challengeCreator.privateDescription}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isPublic}
              aria-label={gameText.challengeCreator.visibilityLabel}
              className={`${styles.visibility} ${isPublic ? styles.visibilityPublic : ''}`}
              onClick={() => setIsPublic((current) => !current)}
            >
              <span className={styles.switchTrack} aria-hidden="true">
                <span className={styles.switchThumb} />
              </span>
              {isPublic ? gameText.challengeList.public : gameText.challengeList.private}
            </button>
          </div>
        </div>
      </section>

      <section className={styles.questionSection} aria-labelledby={`${id}-questions`}>
        <div className={styles.sectionHeading}>
          <span className={styles.step}>02</span>
          <div>
            <h2 id={`${id}-questions`}>{gameText.challengeCreator.questionsTitle}</h2>
            <p>{gameText.challengeCreator.questionsDescription}</p>
          </div>
        </div>

        <div className={styles.questionList}>
          {questions.map((question, questionIndex) => {
            const questionId = `${id}-question-${question.id}`;
            return (
              <fieldset className={styles.questionCard} key={question.id}>
                <legend className={styles.questionLegend}>
                  <span className={styles.questionNumber}>{String(questionIndex + 1).padStart(2, '0')}</span>
                  {gameText.challengeCreator.questionLabel}
                  {questions.length > 1 && (
                    <button
                      type="button"
                      className={styles.removeQuestion}
                      onClick={() => setQuestions((current) => current.filter(({ id: itemId }) => itemId !== question.id))}
                      aria-label={`${gameText.challengeCreator.removeQuestion} ${questionIndex + 1}`}
                    >
                      {gameText.challengeCreator.removeQuestion}
                    </button>
                  )}
                </legend>

                <div className={styles.field}>
                  <label htmlFor={`${questionId}-type`}>{gameText.challengeCreator.questionTypeLabel}</label>
                  <select
                    id={`${questionId}-type`}
                    className={styles.input}
                    value={question.type}
                    onChange={(event) => {
                      const type = event.target.value;
                      if (isQuestionType(type)) {
                        updateQuestion(question.id, (current) => ({ ...current, type }));
                      }
                    }}
                  >
                    <option value="choice">{gameText.challengeCreator.choiceType}</option>
                    <option value="text">{gameText.challengeCreator.textType}</option>
                    <option value="map_click">{gameText.challengeCreator.mapType}</option>
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor={`${questionId}-prompt`}>{gameText.challengeCreator.promptLabel}</label>
                  <textarea
                    id={`${questionId}-prompt`}
                    className={styles.textarea}
                    maxLength={1000}
                    rows={2}
                    required
                    value={question.prompt}
                    onChange={(event) => updateQuestion(question.id, (current) => ({ ...current, prompt: event.target.value }))}
                    placeholder={gameText.challengeCreator.promptPlaceholder}
                  />
                </div>

                {question.type === 'choice' && (
                  <div className={styles.answerGroup}>
                    <div className={styles.answerHeading}>
                      <span>{gameText.challengeCreator.optionsLabel}</span>
                      <span>{gameText.challengeCreator.correctOptionHint}</span>
                    </div>
                    {question.options.map((option, optionIndex) => (
                      <div className={styles.optionRow} key={optionIndex}>
                        <input
                          type="radio"
                          name={`${questionId}-correct`}
                          aria-label={`${gameText.challengeCreator.markCorrect} ${optionIndex + 1}`}
                          checked={question.correctOption === optionIndex}
                          onChange={() => updateQuestion(question.id, (current) => ({ ...current, correctOption: optionIndex }))}
                        />
                        <input
                          className={styles.input}
                          type="text"
                          maxLength={500}
                          required
                          value={option}
                          onChange={(event) => updateQuestion(question.id, (current) => ({
                            ...current,
                            options: current.options.map((value, index) => index === optionIndex ? event.target.value : value),
                          }))}
                          placeholder={`${gameText.challengeCreator.optionPlaceholder} ${optionIndex + 1}`}
                          aria-label={`${gameText.challengeCreator.optionLabel} ${optionIndex + 1}`}
                        />
                        {question.options.length > 2 && (
                          <button
                            type="button"
                            className={styles.removeOption}
                            aria-label={`${gameText.challengeCreator.removeOption} ${optionIndex + 1}`}
                            onClick={() => updateQuestion(question.id, (current) => ({
                              ...current,
                              options: current.options.filter((_, index) => index !== optionIndex),
                              correctOption: current.correctOption === optionIndex
                                ? 0
                                : current.correctOption > optionIndex
                                  ? current.correctOption - 1
                                  : current.correctOption,
                            }))}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                    {question.options.length < 10 && (
                      <button
                        type="button"
                        className={styles.addInline}
                        onClick={() => updateQuestion(question.id, (current) => ({ ...current, options: [...current.options, ''] }))}
                      >
                        + {gameText.challengeCreator.addOption}
                      </button>
                    )}
                  </div>
                )}

                {question.type === 'text' && (
                  <div className={styles.answerGroup}>
                    <div className={styles.answerHeading}>
                      <span>{gameText.challengeCreator.acceptedAnswersLabel}</span>
                      <span>{gameText.challengeCreator.acceptedAnswersHint}</span>
                    </div>
                    {question.acceptedAnswers.map((answer, answerIndex) => (
                      <div className={styles.optionRow} key={answerIndex}>
                        <input
                          className={styles.input}
                          type="text"
                          maxLength={500}
                          required
                          value={answer}
                          onChange={(event) => updateQuestion(question.id, (current) => ({
                            ...current,
                            acceptedAnswers: current.acceptedAnswers.map((value, index) => index === answerIndex ? event.target.value : value),
                          }))}
                          placeholder={`${gameText.challengeCreator.acceptedAnswerPlaceholder} ${answerIndex + 1}`}
                          aria-label={`${gameText.challengeCreator.acceptedAnswerLabel} ${answerIndex + 1}`}
                        />
                        {question.acceptedAnswers.length > 1 && (
                          <button
                            type="button"
                            className={styles.removeOption}
                            aria-label={`${gameText.challengeCreator.removeAnswer} ${answerIndex + 1}`}
                            onClick={() => updateQuestion(question.id, (current) => ({
                              ...current,
                              acceptedAnswers: current.acceptedAnswers.filter((_, index) => index !== answerIndex),
                            }))}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                    {question.acceptedAnswers.length < 20 && (
                      <button
                        type="button"
                        className={styles.addInline}
                        onClick={() => updateQuestion(question.id, (current) => ({
                          ...current,
                          acceptedAnswers: [...current.acceptedAnswers, ''],
                        }))}
                      >
                        + {gameText.challengeCreator.addAnswer}
                      </button>
                    )}
                  </div>
                )}

                {question.type === 'map_click' && (
                  <div className={styles.mapFields}>
                    <p className={styles.helper}>{gameText.challengeCreator.mapCoordinatesHint}</p>
                    <div className={styles.coordinateFields}>
                      <div className={styles.field}>
                        <label htmlFor={`${questionId}-lat`}>{gameText.challengeCreator.latitudeLabel}</label>
                        <input
                          id={`${questionId}-lat`}
                          className={styles.input}
                          type="number"
                          min="-90"
                          max="90"
                          step="any"
                          required
                          value={question.lat}
                          onChange={(event) => updateQuestion(question.id, (current) => ({ ...current, lat: event.target.value }))}
                          placeholder="46.0569"
                        />
                      </div>
                      <div className={styles.field}>
                        <label htmlFor={`${questionId}-lng`}>{gameText.challengeCreator.longitudeLabel}</label>
                        <input
                          id={`${questionId}-lng`}
                          className={styles.input}
                          type="number"
                          min="-180"
                          max="180"
                          step="any"
                          required
                          value={question.lng}
                          onChange={(event) => updateQuestion(question.id, (current) => ({ ...current, lng: event.target.value }))}
                          placeholder="14.5058"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      className={styles.mapPickerButton}
                      onClick={() => openMapPicker(question.id, 'target')}
                    >
                      {gameText.challengeCreator.chooseTargetOnMap}
                    </button>
                  </div>
                )}

                <div className={styles.contextGroup}>
                  <div className={styles.contextHeading}>
                    <div>
                      <p className={styles.contextTitle}>{gameText.challengeCreator.mapContextLabel}</p>
                      <p className={styles.helper}>{gameText.challengeCreator.mapContextHint}</p>
                    </div>
                    {question.mapContextGeoObjectId && (
                      <span className={styles.contextSelected}>{question.mapContextName}</span>
                    )}
                  </div>
                  {question.mapContextGeoObjectId ? (
                    <div className={styles.contextActions}>
                      <button
                        type="button"
                        className={styles.mapPickerButton}
                        onClick={() => openMapPicker(question.id, 'context')}
                      >
                        {gameText.challengeCreator.changeMapContext}
                      </button>
                      <button
                        type="button"
                        className={styles.clearContext}
                        onClick={() => clearContext(question.id)}
                      >
                        {gameText.challengeCreator.removeMapContext}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className={styles.contextSearchRow}>
                        <input
                          className={styles.input}
                          type="search"
                          maxLength={100}
                          disabled={question.contextLoading}
                          value={question.contextSearch}
                          onChange={(event) => updateQuestion(question.id, (current) => ({
                            ...current,
                            contextSearch: event.target.value,
                            contextResults: [],
                            contextError: null,
                          }))}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                              event.preventDefault();
                              void searchContext(question.id, question.contextSearch);
                            }
                          }}
                          placeholder={gameText.challengeCreator.contextSearchPlaceholder}
                          aria-label={gameText.challengeCreator.contextSearchLabel}
                        />
                        <button
                          type="button"
                          className={styles.contextSearchButton}
                          disabled={!question.contextSearch.trim() || question.contextLoading}
                          onClick={() => void searchContext(question.id, question.contextSearch)}
                        >
                          {question.contextLoading
                            ? gameText.challengeCreator.searchingContext
                            : gameText.challengeCreator.searchContext}
                        </button>
                      </div>
                      <button
                        type="button"
                        className={styles.mapPickerButton}
                        onClick={() => openMapPicker(question.id, 'context')}
                      >
                        {gameText.challengeCreator.chooseContextOnMap}
                      </button>
                      {question.contextResults.length > 0 && (
                        <div className={styles.contextResults} role="listbox" aria-label={gameText.challengeCreator.contextResultsLabel}>
                          {question.contextResults.map((object) => (
                            <button
                              key={object.id}
                              type="button"
                              role="option"
                              aria-selected={false}
                              className={styles.contextResult}
                              onClick={() => selectContext(question.id, object)}
                            >
                              <span aria-hidden="true">⌖</span>
                              {object.name}
                            </button>
                          ))}
                        </div>
                      )}
                      {question.contextError && (
                        <p className={styles.error} role="alert">{question.contextError}</p>
                      )}
                    </>
                  )}
                </div>

                <div className={styles.optionalFields}>
                  <div className={styles.field}>
                    <label htmlFor={`${questionId}-hint`}>
                      {gameText.challengeCreator.hintLabel} <span>{gameText.challengeCreator.optionalLabel}</span>
                    </label>
                    <input
                      id={`${questionId}-hint`}
                      className={styles.input}
                      type="text"
                      maxLength={2000}
                      value={question.hint}
                      onChange={(event) => updateQuestion(question.id, (current) => ({ ...current, hint: event.target.value }))}
                      placeholder={gameText.challengeCreator.hintPlaceholder}
                    />
                  </div>
                  <div className={styles.field}>
                    <label htmlFor={`${questionId}-fact`}>
                      {gameText.challengeCreator.factLabel} <span>{gameText.challengeCreator.optionalLabel}</span>
                    </label>
                    <input
                      id={`${questionId}-fact`}
                      className={styles.input}
                      type="text"
                      maxLength={2000}
                      value={question.fact}
                      onChange={(event) => updateQuestion(question.id, (current) => ({ ...current, fact: event.target.value }))}
                      placeholder={gameText.challengeCreator.factPlaceholder}
                    />
                  </div>
                </div>
              </fieldset>
            );
          })}
        </div>

        <button
          type="button"
          className={styles.addQuestion}
          disabled={questions.length >= 100}
          onClick={addQuestion}
        >
          <span aria-hidden="true">+</span>
          {gameText.challengeCreator.addQuestion}
        </button>
      </section>

      {error && <p className={styles.error} role="alert">{error}</p>}

      <div className={styles.formFooter}>
        <span>{gameText.challengeCreator.requiredFieldsHint}</span>
        <button
          type="submit"
          className={styles.submit}
          disabled={isSaving || questions.some((question) => question.contextLoading)}
        >
          {isSaving
            ? gameText.challengeCreator.saving
            : challengeId
              ? gameText.challengeCreator.update
              : gameText.challengeCreator.submit}
          {!isSaving && <span aria-hidden="true">→</span>}
        </button>
      </div>
    </form>
  );
}

export default ChallengeForm;
