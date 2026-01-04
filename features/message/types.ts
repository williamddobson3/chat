export interface Message {
  id: string
  channelId: string
  userId: string
  content: string
  createdAt: Date
  updatedAt: Date
  user?: {
    id: string
    name: string
    avatar?: string | null
  }
}

export interface SendMessageData {
  channelId: string
  content: string
}

