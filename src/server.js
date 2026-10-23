import express from "express"
 
const app = express()

app.get('/', (req , res) => {
  res.send("<h1>Rodando</h1>")
})

app.listen(3000, () => {
  console.log("Rodando na porta 3000")
})