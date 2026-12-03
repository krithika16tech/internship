
function TaskCard({name,age,message}){
    return (
        <>
        <Card>
            <CardContent>
                <h1>{name}</h1>
                <h1>{message}</h1>
                <h1>{age}</h1>

            </CardContent>
        </Card>
        </>
    )
}
export default TaskCard