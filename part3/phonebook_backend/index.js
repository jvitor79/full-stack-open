const express = require('express')
var morgan = require('morgan')
var cors = require('cors')

var corsOptions = {
    origin: 'http://localhost:5173'
}


const app = express()
app.use(cors(corsOptions))
app.use(express.static('dist'))
const PORT = 3001

let persons = [
    { 
      "id": "1",
      "name": "Arto Hellas", 
      "number": "040-123456"
    },
    { 
      "id": "2",
      "name": "Ada Lovelace", 
      "number": "39-44-5323523"
    },
    { 
      "id": "3",
      "name": "Dan Abramov", 
      "number": "12-43-234345"
    },
    { 
      "id": "4",
      "name": "Mary Poppendieck", 
      "number": "39-23-6423122"
    }
]

app.use(express.json())
morgan.token('req-body', (req) => req.method === 'POST' ? JSON.stringify(req.body) : '')
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :req-body'))

app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.get('/api/persons', (req, res) => {
    res.json(persons)
})

app.get('/api/persons/:id', (req, res) => {
    const id = req.params.id
    const person = persons.find(p => p.id === id)
    if (person) {
        res.json(person)
    } else {
        res.status(404).json({ error: 'Person not found' }).end()
    }
})

app.get('/api/persons/info', (req, res) => {
    const info = `Phonebook has info for ${persons.length} people`
    const date = new Date(Date.now()).toUTCString()
    res.send(`${info}<br /><br />${date}`)
})

app.delete('/api/persons/:id', (req, res) => {
    const id = req.params.id
    const personIndex = persons.findIndex(p => p.id === id)
    if (personIndex !== -1) {
        persons.splice(personIndex, 1)
        res.status(204).end()
    } else {
        res.status(404).json({ error: 'Person not found' }).end()
    }
})

const generateId = () => (Math.random() * 10000000000).toString()

app.post('/api/persons', (req, res) => {
    const { name, number } = req.body
    if (!name || !number) {
        return res.status(400).json({ error: 'Name and number are required' }).end()
    }
    const existingPerson = persons.find(p => p.name === name)
    if (existingPerson) {
        return res.status(400).json({ error: 'Name must be unique' }).end()
    }
    let id = generateId()
    while (persons.some(p => p.id === id)) {
        id = generateId()
    }
    // Keep generating a new ID until it is unique
    // Very bad decision, better with UUID
    const newPerson = { id, name, number }
    persons = persons.concat(newPerson)
    res.status(201).json(newPerson)
})

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})