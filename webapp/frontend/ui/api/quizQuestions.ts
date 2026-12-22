import { getChallengeQuestions } from './apiQuestionsService';
import { CHALLENGE_TYPE_CATEGORIES, type ChallengeGameType, type Question } from "./types";
import { getMultipleChoiceQuestions, type MultipleChoiceQuestion } from "./multipleChoiceQuestions";
import { getTextAnswerQuestions, type TextAnswerQuestion } from './textAnswerQuestions';


export type QuizQuestion = ({ kind: 'map' } & Question) | ({ kind: 'choice' } & MultipleChoiceQuestion) | ({ kind: 'text' } & TextAnswerQuestion);

const shuffle = (questions: QuizQuestion[]) => [...questions].sort(() => Math.random() - 0.5);

export const getQuizQuestions = async (type: ChallengeGameType, count = 10): Promise<QuizQuestion[]> => {
    const [mapQuestions, choiceQuestions, textQuestions] = await Promise.all([
        getChallengeQuestions(CHALLENGE_TYPE_CATEGORIES[type], ['europe']),
        getMultipleChoiceQuestions(type),
        getTextAnswerQuestions(type),
    ]);

    const allQuestions: QuizQuestion[] = [];

    for (const question of mapQuestions) {
        allQuestions.push({ ...question, kind: 'map' });
    }
    for (const question of choiceQuestions) {
        allQuestions.push({ ...question, kind: 'choice' });
    }
    for (const question of textQuestions) {
        allQuestions.push({ ...question, kind: 'text' });
    }

    return shuffle(allQuestions).slice(0, count);
}