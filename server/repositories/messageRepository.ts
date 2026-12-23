// Gère les messages reçus depuis le formulaire de contact public.
// Conserve uniquement le hachage quotidien de l'adresse IP.
import type { RowDataPacket } from 'mysql2/promise'
import type { ContactMessage } from '~~/shared/types'
import { executeSql, queryRows } from '../utils/db'

interface MessageRow extends RowDataPacket {
  id: number
  sender_name: string
  sender_email: string
  subject: string
  body: string
  is_read: number
  created_at: Date
}

export async function insertMessage(data: {
  senderName: string
  senderEmail: string
  subject: string
  body: string
  ipHash: string
}): Promise<number> {
  const result = await executeSql(
    `INSERT INTO messages (sender_name, sender_email, subject, body, is_read, ip_hash)
     VALUES (?, ?, ?, ?, 0, ?)`,
    [data.senderName, data.senderEmail, data.subject, data.body, data.ipHash],
  )
  return result.insertId
}

export async function listMessages(): Promise<ContactMessage[]> {
  const rows = await queryRows<MessageRow[]>(
    `SELECT id, sender_name, sender_email, subject, body, is_read, created_at
     FROM messages
     WHERE is_active = 1
     ORDER BY is_read ASC, created_at DESC`,
  )
  return rows.map((row) => ({
    id: row.id,
    senderName: row.sender_name,
    senderEmail: row.sender_email,
    subject: row.subject,
    body: row.body,
    isRead: row.is_read === 1,
    createdAt: new Date(row.created_at).toISOString(),
  }))
}

export async function setMessageReadState(id: number, isRead: boolean): Promise<void> {
  await executeSql(`UPDATE messages SET is_read = ? WHERE id = ?`, [isRead ? 1 : 0, id])
}

export async function deleteMessage(id: number): Promise<void> {
  await executeSql(`UPDATE messages SET is_active = 0 WHERE id = ?`, [id])
}
