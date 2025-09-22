// เรียกใช้ library express ด้วยคำสั่ง require
const express = require('express')
const bodyparser = require('body-parser')
const mysql = require('mysql2/promise')
const cors = require('cors')
// express() → สร้าง server
// body-parser → เอาไว้แปลงข้อมูลที่ client ส่งมา (เช่น JSON) ให้กลายเป็น object ใช้งานง่าย ๆ
// app.use(bodyParser.json()) → บอก server ให้เตรียมรับ JSON

// GET /users สำหรับ get users ทั้งหมดที่บันทึกเข้าไปออกมา
// POST /users สำหรับการสร้าง users ใหม่บันทึกเข้าไป
// GET /users/:id สำหรับการดึง users รายคนออกมา
// PUT /users/:id สำหรับการแก้ไข users รายคน (ตาม id ที่บันทึกเข้าไป)
// DELETE /users/:id สำหรับการลบ users รายคน (ตาม id ที่บันทึกเข้าไป)


//https://docs.mikelopster.dev/c/web101/chapter-10/workshop restapi เชื่อม database | ที่เห็นคือเราเชื่อม restapi กับ postman dataมันไม่ได้ถูกเก็บใน databaseจริง 

// ประกาศเริ่มต้นการใช้ express
const app = express()
const port = 8000
app.use(bodyparser.json())
app.use(cors())
// // เราสร้างตัวแปร users ขึ้นมาเป็น Array จำลองการเก็บข้อมูลใน Server (ซึ่งของจริงจะเป็น database)
// let users = []
// let counter = 0


//function connect mysql โดยจะโดนเรียกทุกครั้งที่ start server
const connectMYSQL = async () => {
  conn = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'tutorials',
    port: 8889
  })
}

const validateData = (userData) => {
  let errors = []
  //ถ้าfield นั้นไม่มีค่า null ให้ทำการใส่ข้อความไปในarray error 
  if (!userData.firstname) {
    errors.push('Please enter firstname')
  }
  if (!userData.lastname) {
    errors.push('Please enter lastname')
  }
  if (!userData.age) {
    errors.push('Please enter age')
  }
  if (!userData.gender) {
    errors.push('Please enter gender')
  }
  if (!userData.description) {
    errors.push('Please enter description')
  }
  if (!userData.interest) {
    errors.push('Please enter interest')
  }

  return errors
}

//ประกาศ function get เพื่อดึง data มาจาก database
app.get('/users', async (req, res) => {
  //error handle
  try {
    let results = await conn.query('SELECT * FROM users')
    res.json(results[0]) //result[0] เป็นค่าของ rows ทั้งหมดที่ query ออกมาได้
  } catch (error) {
    console.error('Error fetching users:', error.message)
    res.status(500).json({ error: 'Error fetching users' })
  }
})

app.post('/users', async (req, res) => {
  const data = req.body

  try {
    //error handle
    const errors = validateData(data)
    if (errors.length > 0) {
      throw {
        errorMessage: 'กรอกข้อมูลไม่ครบ',
        errors: errors
      }
    }
    const result = await conn.query('INSERT INTO users SET ?', data)
    const userId = result[0].insertId

    res.status(201).json({ message: 'User created successfully', userId })
  } catch (error) {
    const errorMessage = error.errorMessage || 'Something wrong guys'
    const errors = error.errors || []
    console.log('error message',errorMessage)
    res.status(500).json({ //การส่งไปยัง frontend ผ่านaxios เวลาเรียกใช้งาน error คือ error.response
      message: errorMessage,
      errors: errors
    })
    }
})

app.get('/users/:id', async (req, res) => {
  const id = req.params.id
  try {
    let results = await conn.query('SELECT * FROM users WHERE id = ?', id)
    //results[0] มัร return เป็น arrayy index0
    if (results[0].length > 0) {
      res.json(results[0][0]) //ใส่[0]อีกรอบเพื่อเข้าไปไม่ให้มัน ไม่returnเป็น array
    } else {
      throw new Error('cannot find') //เป็นการยัด error
    }
  } catch (error) {
    console.error('Error fetching user:', error.message)
    res.status(500).json({
      message: 'something wrong ',
      errorMessage: error.message
    })
  }
})

app.put('/users/:id', async (req, res) => {
  const id = req.params.id
  const data = req.body

  try {
    const result = await conn.query('UPDATE users SET ? WHERE id = ?', [data, id])
    if (result[0].affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' })
    }
    res.json({ message: 'User updated successfully', userId: id })
  } catch (error) {
    console.error('Error updating user:', error.message)
    res.status(500).json({ error: 'Error updating user' })
  }
})

app.delete('/users/:id', async (req, res) => {
  const id = req.params.id

  try {
    const result = await conn.query('DELETE FROM users WHERE id = ?', [id])
    if (result[0].affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' })
    }
    res.json({ message: 'User deleted successfully', userId: id })
  } catch (error) {
    console.error('Error deleting user:', error.message)
    res.status(500).json({ error: 'Error deleting user' })
  }
})


//why result[0]
// return ผลลัพธ์เป็น array 2 ค่าไว้ครับ (สมมุติชื่อ result)
// result[0] เป็นค่าของ rows ทั้งหมดที่ query ออกมาได้
// result[1] เป้นค่าของ fields (ชื่อ column) ทั้งหมดที่ query ออกมาได้

// สร้าง API path '/users' และคืนคำ Hello world ออกมาผ่าน API
// app.get('/users', (req, res) => {
//   //เราสามารถดึงข้อมูลแค่ที่เราสนใจได้ โดยใช้ map mapจะaccesถึง elementทุกตัว แค่นั้น
//   const filternameuser = users.map(user => {
//     return {
//       firstname: user.firstname,
//       lastname: user.lastname,
//       fullname: user.firstname + ' ' + user.lastname
//     }
//   })
//   res.json(filternameuser)
// })


// GET /users/:id สำหรับการดึง users รายคนออกมา
// app.get('/users/:id', (req, res) => {
//   let id = req.params.id

//   //หาindexที่จะดึงข้อมูลออกมา
//   let selectedIndex = users.findIndex(user => user.id == id)
//   //respond
//   res.json(users[selectedIndex])
// })

// //path = POST /user
// app.post('/user', (req, res) => {
//   let user = req.body
//   counter += 1
//   user.id = counter
//   users.push(user)
//   res.json({
//     message: 'add ok',
//     user: user
//   })
// })

// path = PUT /user/:id  | :id จะเรียกว่า param ก็เหมือน parameterแหละจะใส่ข้อมูลไรมาก็ได้หลัง url
// ใช้สำหรับแก้ไข
// app.put('/user/:id', (req, res) => {
//   const id = req.params.id
//   const data = req.body

//   const userToUpdate = users.find((user) => user.id === parseInt(id))

//   if (!userToUpdate) {
//     return res.status(404).json({ message: 'User not found' })
//   }

//   userToUpdate.firstname = data.firstname || userToUpdate.firstname
//   userToUpdate.lastname = data.lastname || userToUpdate.lastname
//   userToUpdate.age = data.age || userToUpdate.age

//   res.json({ message: 'User updated successfully', user: userToUpdate })
// })

// // Route handler for getting all users
// // เชื่อมต่อกับ database
// app.get('/testdb', (req, res) => {
//   mysql.createConnection({
//     host: 'localhost',
//     user: 'root',
//     password: 'root',
//     database: 'tutorials',
//     port: 8889
//   }).then((conn) => {
//     // สิ่งนี้เราเรียกกันว่า promise
//     conn
//       .query('SELECT * FROM users')
//       .then((results) => {
//         res.json(results[0])
//       })
//       .catch((error) => {
//         console.error('Error fetching users:', error.message)
//         res.status(500).json({ error: 'Error fetching users' })
//       })
//   })
// })

//การใช้ await เพื่อรอผลลัพธ์
// app.get('/testdb-async', async (req, res) => {
//   try {
//     const conn = await mysql.createConnection({
//       host: 'localhost',
//       user: 'root',
//       password: 'root',
//       database: 'tutorials',
//       port: 8889
//     })
//     const results = await conn.query('SELECT * FROM users')
//     res.json(results[0])
//   } catch (error){
//     console.error('Error fetching users:', error.message)
//     res.status(500).json({ error: 'Error fetching users' })
//   }
// })

// // จะใช้แบบว่าเจาะจงฟิวๆหนึ่ง
// app.patch('/user/:id', (req, res) => {
//   const id = req.params.id
//   const data = req.body

//   const userToUpdate = users.find((user) => user.id === parseInt(id))

//   if (!userToUpdate) {
//     return res.status(404).json({ message: 'User not found' })
//   }

//   if (data.firstname) {
//     userToUpdate.firstname = data.firstname
//   }

//   if (data.lastname) {
//     userToUpdate.lastname = data.lastname
//   }

//   if (data.age) {
//     userToUpdate.age = data.age
//   }
// })

// app.delete('/user/:index', (req, res) => {
//   const index = req.params.index

//   // Check if the index is valid
//   if (index >= 0 && index < users.length) {
//     // Remove the user at the specified index
//     const deletedUser = users.splice(index, 1)[0] //เป็นการลบแบบที่มีการคืนค่า
//     res.json({ message: 'User deleted successfully', user: deletedUser })
//   } else {
//     res.status(404).json({ error: 'User not found' })
//   }
// })

// ประกาศ​gxbf http server ที่ port 8000 (ตามตัวแปร port)
app.listen(port, async () => {
  //calling connectMYSQL function ตอน start server เพื่อเชื่อมต่อกับ database
  await connectMYSQL()
  console.log(`Example app listening on port ${port}`)
})

// cd เข้าไฟล์ แล้ว node index.js
// กด control + c ทุกครั้งเด้อที่จะรันใหม่ (วิธีรันปกติ)

//ถ้าใช้ การรันแบบ nodemon
//npx nodemon index.js