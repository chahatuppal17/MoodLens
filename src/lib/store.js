import { useState, useEffect, useRef } from 'react'
import { fetchData, pushData } from './net.js'
export const CIRCLES = {
  family: {
    name: 'Family',
    color: '#F59E0B',
    emoji: '🏡',
    tag: 'Voice-first',
    max: 8,
    rels: ['Mother', 'Father', 'Sibling', 'Grandparent', 'Relative'],
    desc: 'Parents, grandparents and siblings back home.',
    feats: [
      '15-second voice pulse, no typing',
      'A daily question for the whole family',
      'Emotional weather for each person',
    ],
  },
  friends: {
    name: 'Friends',
    color: '#4F46E5',
    emoji: '⚡',
    tag: 'Squad radar',
    max: 5,
    rels: ['Best friend', 'Friend', 'Roommate', 'Colleague'],
    desc: 'The small group scattered across the map.',
    feats: [
      'Social battery, so no one has to explain',
      'Low-pressure, zero streak shaming',
      'Hangout matching across time zones',
    ],
  },
  partner: {
    name: 'Partner',
    color: '#EC4899',
    emoji: '💖',
    tag: 'Closing the distance',
    max: 1,
    rels: ['Partner'],
    desc: 'One person, closing the distance together.',
    feats: ['Reunion countdown', 'Daily prompt, revealed together', 'The Threshold for moving in'],
  },
}
export const ZONES = [
  ['Asia/Kolkata', 'India'],
  ['Asia/Seoul', 'Seoul'],
  ['Asia/Tokyo', 'Tokyo'],
  ['Asia/Dubai', 'Dubai'],
  ['Europe/London', 'London'],
  ['America/New_York', 'New York'],
  ['America/Los_Angeles', 'San Francisco'],
  ['Australia/Sydney', 'Sydney'],
]
export const MOODS = ['😔', '😐', '🙂', '😊', '🤩']
const COLORS = ['#4F46E5', '#06B6D4', '#EC4899', '#F59E0B', '#10B981', '#8B5CF6']
export const avatarColor = (s) =>
  COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length]
export const uid = () => Math.random().toString(36).slice(2, 9)
export const code = () =>
  Array.from({ length: 6 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[(Math.random() * 31) | 0]).join(
    ''
  )
export const toast = (m) => window.dispatchEvent(new CustomEvent('ml-toast', { detail: m }))
export const ago = (t) => {
  const m = ((Date.now() - t) / 6e4) | 0
  return m < 1
    ? 'just now'
    : m < 60
      ? m + 'm ago'
      : m < 1440
        ? ((m / 60) | 0) + 'h ago'
        : ((m / 1440) | 0) + 'd ago'
}
const get = (k, f) => {
  try {
    const s = localStorage.getItem(k)
    return s ? JSON.parse(s) : f
  } catch {
    return f
  }
}
const put = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {}
}
export function useLS(key, init) {
  const [v, setV] = useState(() => get(key, init))
  useEffect(() => put(key, v), [key, v])
  return [v, setV]
}
export const getUsers = () => get('ml_users', {})
export const setUsers = (u) => put('ml_users', u)
export async function sha(t) {
  try {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')
  } catch {
    return btoa(t)
  }
}
export const dkey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const I = (cid, emoji, title, mins, mode) => ({ id: uid(), cid, emoji, title, mins, mode })
export const defaultIdeas = () => [
  I('family', '🍳', 'Cook the same recipe on video call', 45, 'Virtual'),
  I('family', '📞', 'Sunday voice-note catch-up', 15, 'Virtual'),
  I('family', '🎶', 'Online antakshari night', 60, 'Virtual'),
  I('family', '🏡', 'Home-cooked lunch together', 120, 'In person'),
  I('friends', '🎮', 'Gartic Phone party', 60, 'Virtual'),
  I('friends', '🍿', 'Watch party', 120, 'Virtual'),
  I('friends', '☕', 'Coffee catch-up', 60, 'In person'),
  I('friends', '🥾', 'Weekend hike', 180, 'In person'),
  I('partner', '🍝', 'Cook the same pasta on FaceTime', 45, 'Virtual'),
  I('partner', '🎬', 'Rewatch our first-date movie', 90, 'Virtual'),
  I('partner', '🌅', 'Sunset walk-and-talk', 30, 'In person'),
  I('partner', '🎲', 'Deep would-you-rather', 25, 'Virtual'),
]
const inDays = (n) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return dkey(d)
}
const demoPlans = () =>
  [
    ['family', '🍳', 'Cook the same recipe on video call', 2, '18:00', 'Virtual', 45, 'confirmed'],
    ['friends', '🎮', 'Gartic Phone party', 5, '21:00', 'Virtual', 60, 'confirmed'],
    ['partner', '🌅', 'Sunset walk-and-talk', 9, '18:30', 'In person', 30, 'proposed'],
    ['family', '🏡', 'Home-cooked lunch together', 12, '13:00', 'In person', 120, 'proposed'],
  ].map(([cid, emoji, title, n, time, mode, mins, status]) => ({
    id: uid(),
    cid,
    emoji,
    title,
    date: inDays(n),
    time,
    mode,
    mins,
    status,
  }))
const mem = (name, rel, contact, tz, status) => ({
  id: uid(),
  name,
  rel,
  contact,
  tz,
  status,
  code: code(),
})
const demo = () => ({
  onboarded: true,
  plan: 'free',
  answers: {},
  battery: 50,
  moveIn: '',
  set: {},
  circles: {
    family: {
      code: 'MA2K9X',
      members: [
        mem('Ma', 'Mother', 'ma@example.com', 'Asia/Kolkata', 'connected'),
        mem('Papa', 'Father', 'papa@example.com', 'Asia/Kolkata', 'connected'),
        mem('Rohan', 'Sibling', '+91 98765 43210', 'Asia/Kolkata', 'invited'),
      ],
    },
    friends: {
      code: 'SQD4Q7',
      members: [
        mem('Dev', 'Best friend', 'dev@example.com', 'Asia/Tokyo', 'connected'),
        mem('Maya', 'Friend', 'maya@example.com', 'Europe/London', 'connected'),
      ],
    },
  },
  ideas: defaultIdeas(),
  plans: demoPlans(),
  pulses: [4, 3, 4, 2, 3, 5].map((m, i) => ({
    id: uid(),
    t: Date.now() - (6 - i) * 864e5,
    m,
    n: ['Morning tea in the veranda', 'Long day', '', 'Tired but okay', 'Call with Ma', ''][i],
    to: ['family'],
  })),
})
const blank = () => ({
  onboarded: false,
  plan: 'free',
  answers: {},
  battery: 50,
  moveIn: '',
  set: {},
  circles: {},
  pulses: [],
  ideas: defaultIdeas(),
  plans: [],
})
export function useData(user, onFail) {
  const email = user.email,
    token = user.token,
    key = 'ml_d_' + email
  const [d, setD] = useState(() => {
    const s = get(key, null)
    if (!s) return email === 'demo@moodlens.app' ? demo() : blank()
    if (!s.ideas) s.ideas = defaultIdeas()
    if (!s.plans) s.plans = email === 'demo@moodlens.app' ? demoPlans() : []
    return s
  })
  useEffect(() => put(key, d), [key, d])
  const [ready, setReady] = useState(!token),
    t = useRef()
  useEffect(() => {
    if (!token) return
    let live = true
    fetchData(token)
      .then((s) => {
        if (!live) return
        if (s) setD(s)
        setReady(true)
      })
      .catch((e) => {
        if (!live) return
        e.status === 401 ? onFail && onFail() : setReady(true)
      })
    return () => {
      live = false
    }
  }, [token])
  useEffect(() => {
    if (!token || !ready) return
    clearTimeout(t.current)
    t.current = setTimeout(() => pushData(token, d).catch(() => {}), 500)
    return () => clearTimeout(t.current)
  }, [d, ready, token])
  return [d, setD, ready]
}
export const clearData = (email) => {
  try {
    localStorage.removeItem('ml_d_' + email)
  } catch {}
}
