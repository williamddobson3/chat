import { Message, SendMessageData } from '../types'

export async function getMessages(channelId: string, limit = 50): Promise<Message[]> {
  const token = localStorage.getItem('token')
  const res = await fetch(`/api/messages?channelId=${channelId}&limit=${limit}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (!res.ok) {
    throw new Error('Failed to fetch messages')
  }

  const data = await res.json()
  return data.messages.map((msg: any) => ({
    ...msg,
    createdAt: new Date(msg.createdAt),
    updatedAt: new Date(msg.updatedAt),
  }))
}

export async function sendMessage(data: SendMessageData): Promise<Message> {
  const token = localStorage.getItem('token')
  const res = await fetch('/api/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    throw new Error('Failed to send message')
  }

  const message = await res.json()
  return {
    ...message,
    createdAt: new Date(message.createdAt),
    updatedAt: new Date(message.updatedAt),
  }
}

