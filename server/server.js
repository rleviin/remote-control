const express = require('express');
const http = require('http');
const WebSocket = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

let macClient = null;

wss.on('connection', (ws) => {
    console.log('🔌 New connection');

    ws.on('message', (message) => {
        const msg = message.toString().trim();

        // если подключился Mac
        if (msg === 'mac') {
            macClient = ws;
            console.log('✅ Mac connected');
            return;
        }

        // если сообщение от Mac → отправляем в браузер
        if (ws === macClient) {
            wss.clients.forEach(client => {
                if (client !== macClient && client.readyState === 1) {
                    client.send(msg);
                }
            });
            return;
        }

        // если сообщение от браузера → отправляем на Mac
        console.log('📥 Command from web:', msg);

        if (macClient) {
            macClient.send(msg);
        } else {
            ws.send('❌ Mac не подключен');
        }
    });

    ws.on('close', () => {
        console.log('❌ Disconnected');
        if (ws === macClient) macClient = null;
    });
});

app.get('/', (req, res) => {
    res.send(`
    <html>
    <head>
        <title>Remote Control</title>
        <style>
            body {
                background: #000;
                color: #0f0;
                font-family: monospace;
                padding: 20px;
            }
            input {
                width: 60%;
                padding: 10px;
                background: black;
                color: #0f0;
                border: 1px solid #0f0;
            }
            button {
                padding: 10px;
                margin: 5px;
                background: #0f0;
                border: none;
                cursor: pointer;
            }
            #output {
                margin-top: 20px;
                background: #111;
                padding: 10px;
                height: 300px;
                overflow-y: auto;
                white-space: pre-wrap;
            }
        </style>
    </head>
    <body>
        <h1>🚀 Remote Control</h1>

        <input id="cmd" placeholder="Введите команду" />
        <button onclick="sendCommand()">Send</button>

        <br/><br/>

        <button onclick="quick('ls')">📂 ls</button>
        <button onclick="quick('pwd')">📍 pwd</button>
        <button onclick="quick('whoami')">👤 whoami</button>
        <button onclick="quick('cd ~')">🏠 home</button>
        <button onclick="quick('ps aux')">📊 processes</button>
        <button onclick="quick('uptime')">⏱ uptime</button>

        <div id="output"></div>

        <script>
            const ws = new WebSocket('ws://' + location.host);

            ws.onmessage = (event) => {
                document.getElementById('output').innerText += '\\n' + event.data;
            };

            function sendCommand() {
                const cmd = document.getElementById('cmd').value;
                ws.send(cmd);
            }

            function quick(cmd) {
                ws.send(cmd);
            }
        </script>
    </body>
    </html>
    `);
});

server.listen(8080, () => {
    console.log('🚀 Server running on port 8080');
});
