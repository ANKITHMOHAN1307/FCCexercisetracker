
const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

app.use(cors())
app.use(express.static('public'))
app.use(express.urlencoded({ extended: false }))
app.use(express.json())

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

// In-memory storage (replace with database in production)
let users = []
let exercises = []
let userIdCounter = 1
let exerciseIdCounter = 1

// Create a new user
app.post('/api/users', (req, res) => {
  const { username } = req.body
  
  if (!username) {
    return res.json({ error: 'Username is required' })
  }
  
  const newUser = {
    username: username,
    _id: userIdCounter.toString()
  }
  
  users.push(newUser)
  userIdCounter++
  
  res.json(newUser)
})

// Get all users
app.get('/api/users', (req, res) => {
  res.json(users)
})

// Add exercise for a user
app.post('/api/users/:_id/exercises', (req, res) => {
  const userId = req.params._id
  const { description, duration, date } = req.body
  
  const user = users.find(u => u._id === userId)
  if (!user) {
    return res.json({ error: 'User not found' })
  }
  
  if (!description || !duration) {
    return res.json({ error: 'Description and duration are required' })
  }
  
  const exerciseDate = date ? new Date(date) : new Date()
  
  const exercise = {
    _id: exerciseIdCounter.toString(),
    userId: userId,
    description: description,
    duration: parseInt(duration),
    date: exerciseDate.toDateString()
  }
  
  exercises.push(exercise)
  exerciseIdCounter++
  
  res.json({
    username: user.username,
    description: exercise.description,
    duration: exercise.duration,
    date: exercise.date,
    _id: user._id
  })
})

// Get user's exercise log
app.get('/api/users/:_id/logs', (req, res) => {
  const userId = req.params._id
  const { from, to, limit } = req.query
  
  const user = users.find(u => u._id === userId)
  if (!user) {
    return res.json({ error: 'User not found' })
  }
  
  let userExercises = exercises.filter(e => e.userId === userId)
  
  // Filter by date range if provided
  if (from) {
    const fromDate = new Date(from)
    userExercises = userExercises.filter(e => {
      const exerciseDate = new Date(e.date)
      return exerciseDate >= fromDate
    })
  }
  
  if (to) {
    const toDate = new Date(to)
    userExercises = userExercises.filter(e => {
      const exerciseDate = new Date(e.date)
      return exerciseDate <= toDate
    })
  }
  
  // Apply limit if provided
  if (limit) {
    userExercises = userExercises.slice(0, parseInt(limit))
  }
  
  const log = userExercises.map(e => ({
    description: e.description,
    duration: e.duration,
    date: e.date
  }))
  
  res.json({
    username: user.username,
    count: log.length,
    _id: user._id,
    log: log
  })
})

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
