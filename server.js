const startServer = async()=>{
    await connectDb();

    app.listen(process.env.PORT || 3000,()=>{
        console.log(`Server Is Running On Port ${process.env.PORT || 3000}`)
    })
}

startServer();