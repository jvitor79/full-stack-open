const { test, describe, beforeEach, after } = require('node:test')
const supertest = require('supertest')
const app = require('../app')
const assert = require('node:assert')
const listHelper = require('../utils/list_helper')
const mongoose = require('mongoose')
const { listWithOneBlog, listWithManyBlogs, blogsInDb, nonExistingIdBlog, listWithManyUsers, getToken } = require('../utils/test_helper')
const Blog = require('../models/blogs')
const User = require('../models/users')
const bcrypt = require('bcryptjs')

const api = supertest(app)

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})
  const usersToAdd = structuredClone(listWithManyUsers)
  for (const user of usersToAdd) {
    user.passwordHash = await bcrypt.hash(user.passwordHash, 10)
  }
  const users = await User.insertMany(usersToAdd)
  let i = 0
  listWithManyBlogs.forEach(blog => {
    if (i >= listWithManyUsers.length) {
      i = 0
    }
    blog.user = users[i]._id
    i++
  })
  const blogs = await Blog.insertMany(listWithManyBlogs)
  users.forEach(user => {
    const userBlogs = blogs.filter(blog => blog.user.toString() === user._id.toString())
    user.blogs = userBlogs.map(blog => blog._id)
  })
  await Promise.all(users.map(user => user.save()))
})

test('dummy returns one', () => {
  const result = listHelper.dummy(listWithOneBlog)
  assert.strictEqual(result, 1)
})

describe('total likes', () => {
  test('of empty list is zero', () => {
    const result = listHelper.totalLikes([])
    assert.strictEqual(result, 0)
  })
  test('when list has only one blog equals the likes of that', () => {
    const result = listHelper.totalLikes(listWithOneBlog)
    assert.strictEqual(result, 5)
  })

  test('of a bigger list is calculated right', () => {
    const result = listHelper.totalLikes(listWithManyBlogs)
    assert.strictEqual(result, 36)
  })
})

describe('favorite blog', () => {
  test('of empty list is null', () => {
    const result = listHelper.favoriteBlog([])
    assert.strictEqual(result, null)
  })

  test('when list has only one blog equals that blog', () => {
    const result = listHelper.favoriteBlog(listWithOneBlog)
    assert.deepStrictEqual(result, listWithOneBlog[0])
  })

  test('of a bigger list is calculated right', () => {
    const result = listHelper.favoriteBlog(listWithManyBlogs)
    assert.deepStrictEqual(result, listWithManyBlogs[2])
  })
})

describe('most blogs', () => {
  test('of empty list is null', () => {
    const result = listHelper.mostBlogs([])
    console.log('mostBlogs empty list:', result)
    assert.strictEqual(result, null)
  })

  test('when list has only one blog equals that author', () => {
    const result = listHelper.mostBlogs(listWithOneBlog)
    console.log('mostBlogs one blog:', result)
    assert.deepStrictEqual(result, { author: 'Edsger W. Dijkstra', blogs: 1 })
  })

  test('of a bigger list is calculated right', () => {
    const result = listHelper.mostBlogs(listWithManyBlogs)
    console.log('mostBlogs bigger list:', result)
    assert.deepStrictEqual(result, { author: 'Robert C. Martin', blogs: 3 })
  })
})

describe('most likes', () => {
  test('of empty list is null', () => {
    const result = listHelper.mostLikes([])
    console.log('mostLikes empty list:', result)
    assert.strictEqual(result, null)
  })
  test('when list has only one blog equals that author', () => {
    const result = listHelper.mostLikes(listWithOneBlog)
    console.log('mostLikes one blog:', result)
    assert.deepStrictEqual(result, { author: 'Edsger W. Dijkstra', likes: 5 })
  })

  test('of a bigger list is calculated right', () => {
    const result = listHelper.mostLikes(listWithManyBlogs)
    console.log('mostLikes bigger list:', result)
    assert.deepStrictEqual(result, { author: 'Edsger W. Dijkstra', likes: 17 })
  })
})

describe('most blogs API', () => {
  test('GET /api/blogs returns all blogs', async () => {
    const response = await api.get('/api/blogs').expect(200).expect('Content-Type', /application\/json/)
    const blogsAtStart = await blogsInDb()
    assert.strictEqual(response.body.length, blogsAtStart.length)
  })

  test('GET /api/blogs returns blogs with correct structure', async () => {
    const response = await api.get('/api/blogs').expect(200).expect('Content-Type', /application\/json/)
    response.body.forEach(blog => {
      assert.ok(blog.id)
      assert.ok(blog.title)
      assert.ok(blog.author)
      assert.ok(blog.url)
      assert.ok(blog.likes !== undefined)
      assert.ok(blog.user)
      assert.ok(blog.user.username)
      assert.ok(blog.user.name)
    })
  })

  test('POST /api/blogs creates a new blog', async () => {
    const token = await getToken(api)

    const newBlog = {
      title: 'New Blog',
      author: 'Test Author',
      url: 'http://testurl.com',
      likes: 0
    }
    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)
    const blogsAtEnd = await blogsInDb()
    assert.strictEqual(blogsAtEnd.length, listWithManyBlogs.length + 1)
  })

  test('POST /api/blogs without likes defaults to 0', async () => {
    const token = await getToken(api)
    const newBlog = {
      title: 'New Blog Without Likes',
      author: 'Test Author',
      url: 'http://testurl.com'
    }
    const response = (
      await api.post('/api/blogs')
        .send(newBlog)
        .set('Authorization', `Bearer ${token}`)
        .expect(201)
        .expect('Content-Type', /application\/json/)
    )
    assert.strictEqual(response.body.likes, 0)
  })

  test('POST /api/blogs without title or url returns 400', async () => {
    const token = await getToken(api)
    const newBlogWithoutTitle = {
      author: 'Test Author',
      url: 'http://testurl.com',
      likes: 0
    }
    const newBlogWithoutUrl = {
      title: 'New Blog Without URL',
      author: 'Test Author',
      likes: 0
    }
    await api.post('/api/blogs').set('Authorization', `Bearer ${token}`).send(newBlogWithoutTitle).expect(400)
    await api.post('/api/blogs').set('Authorization', `Bearer ${token}`).send(newBlogWithoutUrl).expect(400)
  })

  test('DELETE /api/blogs deletes a blog', async () => {
    const blogsAtStart = await blogsInDb()
    const blogToDelete = blogsAtStart[0]

    const token = await getToken(api)
    await api.delete(`/api/blogs/${blogToDelete.id}`).set('Authorization', `Bearer ${token}`).expect(204)

    const blogsAtEnd = await blogsInDb()
    assert.strictEqual(blogsAtEnd.length, blogsAtStart.length - 1)

    await api.delete(`/api/blogs/${blogToDelete.id}`).set('Authorization', `Bearer ${token}`).expect(404)
  })

  test('PUT /api/blogs updates a blog', async () => {
    const blogsAtStart = await blogsInDb()
    const blogToUpdate = blogsAtStart[0]

    const updatedBlogData = {
      title: 'Updated Title',
      author: 'Updated Author',
      url: 'http://updatedurl.com',
      likes: 10
    }

    const wrongSchemaBlog = {
      title: 'Wrong Schema Blog',
      author: 'Test Author',
      url: 'http://testurl.com',
      likes: 0,
      invalidField: 'This should not be allowed'
    }
    await api.put(`/api/blogs/${blogToUpdate.id}`).send(wrongSchemaBlog).expect(400)

    const response = (
      await api
        .put(`/api/blogs/${blogToUpdate.id}`)
        .send(updatedBlogData)
        .expect(200)
        .expect('Content-Type', /application\/json/)
    )
    assert.strictEqual(response.body.title, updatedBlogData.title)
    assert.strictEqual(response.body.author, updatedBlogData.author)
    assert.strictEqual(response.body.url, updatedBlogData.url)
    assert.strictEqual(response.body.likes, updatedBlogData.likes)

    const nonExistingId = await nonExistingIdBlog()
    await api.put(`/api/blogs/${nonExistingId}`).send(updatedBlogData).expect(404)

    // This should be separate test case for invalid schema update and invalid ID update, but i included here for simplicity
  })
})

describe('User API tests', () => {
  test('GET /api/users returns all users', async () => {
    const response = await api.get('/api/users').expect(200)
    assert.strictEqual(response.body.length, listWithManyUsers.length)
  })

  test('GET /api/users returns users with correct fields', async () => {
    const response = await api.get('/api/users').expect(200).expect('Content-Type', /application\/json/)
    response.body.forEach(user => {
      assert.ok(user.username)
      assert.ok(user.name)
      assert.ok(user.blogs)
      assert.ok(user.blogs.every(blog => blog.title && blog.author && blog.url ))
    })
  })

  test('POST /api/users with short username returns 400', async () => {
    const newUser = {
      username: 'ab',
      name: 'Test User',
      password: 'password123'
    }
    await api.post('/api/users').send(newUser).expect(400)
  })

  test('POST /api/users with short password returns 400', async () => {
    const newUser = {
      username: 'testuser',
      name: 'Test User',
      password: 'pw'
    }
    await api.post('/api/users').send(newUser).expect(400)
  })

  test('POST /api/users with valid data returns 201', async () => {
    const newUser = {
      username: 'validuser',
      name: 'Valid User',
      password: 'validpassword'
    }
    await api.post('/api/users').send(newUser).expect(201)

    const usersAtEnd = await User.find({})
    assert.strictEqual(usersAtEnd.length, listWithManyUsers.length + 1)
  })

  test('POST /api/users with existing username returns 400', async () => {
    const newUser = listWithManyUsers[0]
    await api.post('/api/users').send(newUser).expect(400)
  })
})

after(async () => {
  await mongoose.connection.close()
})
