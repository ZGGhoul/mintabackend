import express from 'express'
import mysql from 'mysql'
import cors from 'cors'
import { configDB } from './configDB.js'

const db = mysql.createConnection(configDB)
const app = express()
app.use(cors())
app.use(express.json())
const port = 8000

app.get('/api/categories', (request, response)=>{
    const sql = `SELECT * FROM categories order by name`
    db.query(sql, (error, result)=>{
        if(error){
            console.log(error)
            response.status(500).json({error:"Adatbázis hiba"})
        }else{
            response.status(200).send(result)
        }
    })
})
//a
app.get('/api/foodsbycateg/:categId', (request, response)=>{
    const {categId} = request.params
    const sql = `SELECT foods.id, foods.title, foods.photo, foods.  price, categories.name
                FROM foods inner join categories on categories.id = foods.categId
                and categories.id = ?
                `
    const values = [categId]
    db.query(sql, values,  (error, result)=>{
        if(error){
            console.log(error)
            response.status(500).json({error:"Adatbázis hiba"})
        }else{
            response.status(200).send(result)
        }
    })
})

app.get('/api/foodsbysearch/:searchedWord', (request, response)=>{
    const {searchedWord} = request.params
    const sql = `SELECT  foods.title, foods.photo, foods.price, categories.name from foods, categories where foods.categId = categories.id and instr(foods.title, ?)>0 order by foods.title
`
    const values = [searchedWord]
    db.query(sql,values,  (error, result)=>{
        if(error){
            console.log(error)
            response.status(500).json({error:"Adatbázis hiba"})
        }else{
            response.status(200).send(result)
        }
    })
})

app.put('/api/food/:id', (request, response)=>{
    const {id} = request.params
    const {price} = request.body
    if(!price){
        return response.status(400).json({error:"Hibás kérés"})
    }
    
    const sql = `UPDATE foods set price = ? where id = ?`
    const values = [price, id]
    db.query(sql, values, (error, result)=>{
        if(error){
            console.log(error)
            return response.status(500).json({error:"Adatbázis hiba"})
        }else{
            //response.status(200).json({msg:"Sikeres módosítás"})
            return response.status(200).json({msg:"Succesfully updated!"})
        }
    })
})

app.post('/api/categories', (request, response)=>{
    const {name, photo, descr} = request.body
    if(!name || !photo || !descr){
        return response.status(400).json({error:"Hibás kérés"})
    }
    const sql = `INSERT INTO categories (name, photo, descr) values (?, ?, ?)`
    const values = [name, photo, descr]
    db.query(sql, values, (error, result)=>{
        if(error){
            console.log(error)
            response.status(500).json({error:"Adatbázis hiba"})
        }else{
            response.status(201).send({msg:'Sikeres "Item succesfully added!"' })
        }
    })
})


app.listen(port, ()=> console.log("Server is listening on port: " + port))