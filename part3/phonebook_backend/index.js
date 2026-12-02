require('dotenv').config()
const express = require('express')
const morgan = require('morgan')
const cors = require('cors')

// Models
const Person = require('./models/persons')
const { ObjectId } = require('mongoose').Types

var corsOptions = {
    origin: 'http://localhost:5173'
}

const app = express()
app.use(cors(corsOptions))
app.use(express.static('dist'))
const PORT = process.env.PORT || 3001

app.use(express.json())
morgan.token('req-body', (req) => req.method === 'POST' ? JSON.stringify(req.body) : '')
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :req-body'))

app.get('/', (req, res) => {
    res.send('Hello World!')
})

app.get('/api/persons', (req, res, next) => {
    Person.find({}).then(persons => {
        res.json(persons)
    }).catch(next)
})

app.get('/api/persons/:id', (req, res, next) => {
    const id = req.params.id
    
    Person.findById(id).then(
        (person) => {
            if (person) {
                res.json(person)
            } else {
                res.status(404).json({ error: 'Person not found' }).end()
            }
        }
    ).catch(err => {
        next(err)
    })
})

app.get('/api/info', (req, res) => {
    Person.find({}).then(persons => {
        const info = `Phonebook has info for ${persons.length} people`
        const date = new Date(Date.now()).toUTCString()
        res.send(`${info}<br /><br />${date}`)
    })
})

app.delete('/api/persons/:id', (req, res, next) => {
    const id = req.params.id
    Person.findByIdAndDelete(id).then(
        (deletedPerson) => {
            if (deletedPerson) {
                res.status(204).end()
            } else {
                res.status(404).json({ error: 'Person not found' }).end()
            }
        }
    ).catch(err => {
        next(err)
    })
})

app.post('/api/persons', (req, res, next) => {
    const { name, number } = req.body
    if (!name || !number) {
        return res.status(400).json({ error: 'Name and number are required' }).end()
    }
    Person.find({name: name}).then(
        (existingPersons) => {
            if (existingPersons && existingPersons.length > 0) {
                return res.status(400).json({ error: 'Name must be unique' }).end()
            }
            const new_person = new Person({ name, number })
            new_person.save().then(savedPerson => {
                res.status(201).json(savedPerson)
            }).catch(err => {
                next(err)
            })
            return
        }
    )
    return
})

app.put('/api/persons/:id', (req, res, next) => {
    const id = req.params.id
    const { name, number } = req.body
    if (!name || !number) {
        return res.status(400).json({ error: 'Name and number are required' }).end()
    }

    Person.findByIdAndUpdate(id, { name, number }, { returnDocument: 'after', runValidators: true }).then(
        (updatedPerson) => {
            if (updatedPerson) {
                res.json(updatedPerson)
            } else {
                res.status(404).json({ error: 'Person not found' }).end()
            }
        }
    ).catch(err => {
        next(err)
    })
})

const handleEndpointNotFound = (req, res) => {
    res.status(404).json({ error: 'Not found' }).end()
}

app.use(handleEndpointNotFound)

const handleError = (error, req, res, next) => {

    console.error(error)

    if (error.name === 'CastError') {
        return res.status(400).json({ error: 'Invalid ID format'}).end()
    }

    if (error.name === 'ValidationError') {
        return res.status(400).json({ error: error.message }).end()
    }

    res.status(500).json({ error: 'Internal server error'}).end()
}

app.use(handleError)

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})