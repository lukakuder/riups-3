import { io } from 'socket.io-client';

const socketUrl = () => new URL(process.env.NEXT_PUBLIC_API_URL || '/api', window.location.href).origin;

export const connectQuizSocket = () => io(socketUrl());