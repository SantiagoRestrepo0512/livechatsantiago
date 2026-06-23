require('dotenv').config()

const express = require('express')
const http = require('http')
const cors = require('cors')
const { Server } = require('socket.io')
const OpenAI = require('openai')

const app = express()
app.use(cors())

const server = http.createServer(app)

const io = new Server(server, {
  cors: { origin: '*' }
})


const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

io.on('connection', (socket) => {
  console.log('Usuario conectado:', socket.id)

  socket.on('send_message', async (data) => {
    console.log('📩 MENSAJE:', data.text)

    const text = data.text?.toLowerCase().trim()

    if (text.startsWith('@ai')) {
      console.log('🤖 ENTRÓ A IA')

        const prompt = data.text.replace(/@ai/i, '').trim()

        try {
          const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
              { role: 'system', content: 'Eres un asistente útil en un chat.' },
              { role: 'user', content: prompt }
            ]
          })
          
          const aiText = response.choices[0].message.content

        io.emit('receive_message', {
          user: 'AI Bot 🤖',
          text: aiText,
          id: 'AI'
        })

      } catch (err) {
        console.log('❌ ERROR OPENAI:', err.message)
      }

      return
    }

    io.emit('receive_message', data)
  })
})

server.listen(3000, () => {
  console.log('Servidor en puerto 3000')
})