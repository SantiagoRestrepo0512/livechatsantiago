<script setup>
import { ref, onMounted } from 'vue'
import { io } from 'socket.io-client'


const socket = io('http://localhost:3000')


const message = ref('')
const messages = ref([])

const username = prompt('Tu nombre:')


const sendMessage = () => {
  if (!message.value) return

  socket.emit('send_message', {
    user: username,
    text: message.value,
    id: socket.id
  })

  message.value = ''
}


onMounted(() => {
  socket.on('receive_message', (data) => {
    messages.value.push(data)
  })
})


const getAvatar = (msg) => {
  if (msg.id === 'AI') {
    return 'https://api.dicebear.com/7.x/bottts/svg?seed=gemini'
  }

  return `https://api.dicebear.com/7.x/initials/svg?seed=${msg.user}`
}


const getColor = (user) => {
  let hash = 0
  for (let i = 0; i < user.length; i++) {
    hash = user.charCodeAt(i) + ((hash << 5) - hash)
  }
  return `hsl(${hash % 360}, 70%, 50%)`
}
</script>

<template>
  <div class="container">
    <h2>💬 Chat en tiempo real</h2>

    <div class="chat-box">
      <div v-for="(msg, index) in messages" :key="index" class="msg">

        <img :src="getAvatar(msg)" width="30" />

        <span :style="{ color: getColor(msg.user) }">
          <strong>{{ msg.user }}:</strong>
        </span>

        {{ msg.text }}

      </div>
    </div>

    <input v-model="message" placeholder="Escribe... (@AI pregunta algo)" />
    <button @click="sendMessage">Enviar</button>
  </div>
</template>

<style>
.container {
  max-width: 600px;
  margin: auto;
  font-family: Arial;
}

.chat-box {
  height: 300px;
  border: 1px solid #ccc;
  overflow-y: auto;
  padding: 10px;
}

.msg {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

input {
  width: 80%;
  padding: 8px;
}

button {
  padding: 8px;
}
</style>