import { io } from 'socket.io-client';

const [code, ...names] = process.argv.slice(2);
for (const name of names) {
  const socket = io('http://localhost:8080');
  socket.on('connect', () => socket.emit('join', code, name, (reply) => console.log(name, reply)));
  socket.on('question', (question) => console.log(name, 'dobil vprašanje', question.index));
}