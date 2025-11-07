// Add your types here
export interface User {
  id: string
  name: string
  email: string
}

export type PollType = 'yesno' | 'single' | 'multiple' | 'approval'
export type PollStatus = 'draft' | 'scheduled' | 'open' | 'closed'

export interface Poll {
  id: string
  title: string
  description?: string
  type: PollType
  options: PollOption[]
  anonymous: boolean
  allowVoteEdit: boolean
  openDate: Date | null
  closeDate: Date | null
  createdBy: string
  createdAt: Date
  status: PollStatus
}

export interface PollOption {
  id: string
  text: string
  votes: number
}

export interface Vote {
  id: string
  pollId: string
  optionIds: string[] // Array for multiple/approval types
  userId: string | null // null if anonymous
  createdAt: Date
  updatedAt?: Date
}

