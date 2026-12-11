const Blog = require('../models/blogs')

const listWithOneBlog = [
  {
    _id: '5a422aa71b54a676234d17f8',
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'https://homepages.cwi.nl/~storm/teaching/reader/Dijkstra68.pdf',
    likes: 5,
    __v: 0
  }
]

const listWithManyBlogs = [
  {
    _id: '5a422a851b54a676234d17f7',
    title: 'React patterns',
    author: 'Michael Chan',
    url: 'https://reactpatterns.com/',
    likes: 7,
    __v: 0
  },
  {
    _id: '5a422aa71b54a676234d17f8',
    title: 'Go To Statement Considered Harmful',
    author: 'Edsger W. Dijkstra',
    url: 'http://www.u.arizona.edu/~rubinson/copyright_violations/Go_To_Considered_Harmful.html',
    likes: 5,
    __v: 0
  },
  {
    _id: '5a422b3a1b54a676234d17f9',
    title: 'Canonical string reduction',
    author: 'Edsger W. Dijkstra',
    url: 'http://www.cs.utexas.edu/~EWD/transcriptions/EWD08xx/EWD808.html',
    likes: 12,
    __v: 0
  },
  {
    _id: '5a422b891b54a676234d17fa',
    title: 'First class tests',
    author: 'Robert C. Martin',
    url: 'http://blog.cleancoder.com/uncle-bob/2017/05/05/TestDefinitions.htmll',
    likes: 10,
    __v: 0
  },
  {
    _id: '5a422ba71b54a676234d17fb',
    title: 'TDD harms architecture',
    author: 'Robert C. Martin',
    url: 'http://blog.cleancoder.com/uncle-bob/2017/03/03/TDD-Harms-Architecture.html',
    likes: 0,
    __v: 0
  },
  {
    _id: '5a422bc61b54a676234d17fc',
    title: 'Type wars',
    author: 'Robert C. Martin',
    url: 'http://blog.cleancoder.com/uncle-bob/2016/05/01/TypeWars.html',
    likes: 2,
    __v: 0
  }
]

const listWithManyUsers = [
  {
    _id: '5a422aa71b54a676234d17f8',
    username: 'user1',
    name: 'User One',
    passwordHash: 'hashedpassword1'
  },
  {
    _id: '5a422aa71b54a676234d17f9',
    username: 'user2',
    name: 'User Two',
    passwordHash: 'hashedpassword2'
  },
  {
    _id: '5a422aa71b54a676234d17fa',
    username: 'user3',
    name: 'User Three',
    passwordHash: 'hashedpassword3'
  }
]

const blogsInDb = async () => {
  const blogs = await Blog.find({})
  return blogs
}

const nonExistingIdBlog = async () => {
  const blog = new Blog({ title: 'temp', author: 'temp', url: 'http://temp.com', likes: 0 })
  await blog.save()
  await blog.deleteOne()
  return blog._id.toString()
}

const getToken = async (api) => {
  const user = listWithManyUsers[0]
  const loginResponse = await api.post('/api/login').send({ username: user.username, password: user.passwordHash })
  return loginResponse.body.token
}


module.exports = {
  listWithOneBlog,
  listWithManyBlogs,
  listWithManyUsers,
  blogsInDb,
  nonExistingIdBlog,
  getToken
}

