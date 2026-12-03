import TaskCard from "./TaskCard";

function Tasklist(){
    const tasks=[
        {
            id:1,
            name:"title1",
            message:"title 1 is shown",
            age:20,
        },
        {
            id:2,
            name:"title2",
            message:"title 2 is shown",
            age:30,
        },
        {
            id:3,
            name:"title3",
            message:"title 3 is shown",
            age: 40,
        }
    ];
    return (
        <>
             <h1>Task List :</h1>
             {tasks.map((task) =>(
                <TaskCard
                   Key={task.id}
                   name={task.name}
                   message={task.message}
                   age={task.age}
                />
             ))
             }
        </>
    )

}