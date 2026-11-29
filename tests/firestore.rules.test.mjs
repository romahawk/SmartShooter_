// Firestore security rules tests.
// Run with: npm run test:rules  (starts the Firestore emulator; needs Java 11+)
import { after, before, beforeEach, describe, it } from 'node:test'
import { readFileSync } from 'node:fs'
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'

const emptyProof = {
  level: 'basic',
  status: 'none',
  url: null,
  platform: null,
  screenshots: [],
  submittedAt: null,
  verifiedAt: null,
  verifiedBy: null,
  rejectionReason: null,
}

function session(userId, overrides = {}) {
  return {
    user_id: userId,
    session_date: '2026-11-29',
    training_type: 'Spot Shooting',
    notes: null,
    total_attempts: 50,
    total_makes: 20,
    accuracy: 40,
    proof: emptyProof,
    verification_status: 'self_logged',
    ...overrides,
  }
}

function round(userId, overrides = {}) {
  return {
    user_id: userId,
    session_id: 's1',
    round_index: 1,
    zone: 'Top Key',
    range: '3PT',
    attempts: 10,
    makes: 4,
    ...overrides,
  }
}

let env

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'smartshooter-rules-test',
    firestore: { rules: readFileSync('firebase/firestore.rules', 'utf8') },
  })
})

after(async () => {
  await env?.cleanup()
})

beforeEach(async () => {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()
    await setDoc(doc(db, 'sessions/alice-session'), session('alice'))
    await setDoc(doc(db, 'rounds/alice-round'), round('alice', { session_id: 'alice-session' }))
    await setDoc(doc(db, 'profiles/alice'), { full_name: 'Alice', weekly_shot_goal: 500 })
  })
})

const as = (uid) => env.authenticatedContext(uid).firestore()

describe('sessions', () => {
  it('owner can create, read and update their own session', async () => {
    const db = as('alice')
    await assertSucceeds(setDoc(doc(db, 'sessions/new'), session('alice')))
    await assertSucceeds(getDoc(doc(db, 'sessions/alice-session')))
    await assertSucceeds(updateDoc(doc(db, 'sessions/alice-session'), { total_makes: 25 }))
  })

  it('signed-out users cannot read sessions', async () => {
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'sessions/alice-session')))
  })

  it('another user cannot read a session', async () => {
    await assertFails(getDoc(doc(as('mallory'), 'sessions/alice-session')))
  })

  it('another user cannot take over a session by rewriting user_id', async () => {
    await assertFails(setDoc(doc(as('mallory'), 'sessions/alice-session'), session('mallory')))
  })

  it('another user cannot create a session for someone else', async () => {
    await assertFails(setDoc(doc(as('mallory'), 'sessions/fake'), session('alice')))
  })

  it('a user cannot mark their own session as verified', async () => {
    const db = as('alice')
    await assertFails(setDoc(doc(db, 'sessions/self-verified'), session('alice', { verification_status: 'verified' })))
    await assertFails(updateDoc(doc(db, 'sessions/alice-session'), { verification_status: 'verified' }))
  })

  it('owner can submit a proof link', async () => {
    const proof = {
      ...emptyProof,
      level: 'external_link',
      status: 'submitted',
      url: 'https://youtu.be/example',
      platform: 'YouTube',
      submittedAt: '2026-11-29T10:00:00.000Z',
    }
    await assertSucceeds(
      updateDoc(doc(as('alice'), 'sessions/alice-session'), { proof, verification_status: 'proof_added' }),
    )
  })

  it('owner can edit a reviewer-verified session without changing its proof', async () => {
    const proof = {
      ...emptyProof,
      level: 'external_link',
      status: 'verified',
      url: 'https://youtu.be/example',
      platform: 'YouTube',
      submittedAt: '2026-11-29T10:00:00.000Z',
    }
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'sessions/verified'), session('alice', { proof, verification_status: 'verified' }))
    })
    const db = as('alice')
    await assertSucceeds(updateDoc(doc(db, 'sessions/verified'), { total_makes: 30 }))
    await assertFails(updateDoc(doc(db, 'sessions/verified'), { 'proof.url': 'https://youtu.be/other' }))
  })

  it('makes cannot exceed attempts', async () => {
    await assertFails(setDoc(doc(as('alice'), 'sessions/bad'), session('alice', { total_makes: 60 })))
  })
})

describe('rounds', () => {
  it('owner can create a round', async () => {
    await assertSucceeds(setDoc(doc(as('alice'), 'rounds/new'), round('alice')))
  })

  it('another user cannot take over a round by rewriting user_id', async () => {
    await assertFails(setDoc(doc(as('mallory'), 'rounds/alice-round'), round('mallory')))
  })

  it('another user cannot read a round', async () => {
    await assertFails(getDoc(doc(as('mallory'), 'rounds/alice-round')))
  })
})

describe('profiles', () => {
  it('owner can update their weekly goal', async () => {
    await assertSucceeds(updateDoc(doc(as('alice'), 'profiles/alice'), { weekly_shot_goal: 700 }))
  })

  it('another user cannot read or write a profile', async () => {
    await assertFails(getDoc(doc(as('mallory'), 'profiles/alice')))
    await assertFails(setDoc(doc(as('mallory'), 'profiles/alice'), { weekly_shot_goal: 1 }))
  })
})
