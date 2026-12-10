import { useState, useEffect, useRef } from 'react'
import './App.css'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/api/tasks/`
function App() {

  // Store tasks received from Django API
  const [tasks, setTasks] = useState([])

  const [loading, setLoading] = useState(true)

  // Current filter
  const [currentFilter, setCurrentFilter] = useState('all')

  // Main input values
  const [taskName, setTaskName] = useState('')
  const [taskDate, setTaskDate] = useState('')
  const [taskTime, setTaskTime] = useState('')

  // Editing values
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editDate, setEditDate] = useState('')
  const [editTime, setEditTime] = useState('')

  // Input references
  const taskInputRef = useRef(null)
  const dateInputRef = useRef(null)
  const timeInputRef = useRef(null)
  const taskFormRef = useRef(null)

  const editNameRef = useRef(null)
  const editDateRef = useRef(null)
  const editTimeRef = useRef(null)


  // Load tasks from Django when the website opens
  useEffect(() => {

    async function fetchTasks() {

      try {
        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error('Failed to load tasks')
        }

        const data = await response.json()
        setTasks(data)

      } catch (error) {
        console.error('Error loading tasks:', error)
        alert('Unable to connect to the backend!')

      } finally {
        setLoading(false)
      }
    }

    fetchTasks()

  }, [])


  // Add a new task
  async function addTask(event) {

    event.preventDefault()

    const name = taskName.trim()

    if (name === '') {
      alert('Please enter a task!')
      taskInputRef.current.focus()
      return
    }

    if (name.length > 100) {
      alert('Task cannot exceed 100 characters!')
      return
    }

    if (taskDate === '') {
      alert('Please select a task date!')
      dateInputRef.current.focus()
      return
    }

    if (taskTime === '') {
      alert('Please select a task time!')
      timeInputRef.current.focus()
      return
    }

    const newTask = {
      name: name,
      date: taskDate,
      time: taskTime,
      completed: false
    }

    try {

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newTask)
      })

      if (!response.ok) {
        throw new Error('Failed to add task')
      }

      const savedTask = await response.json()

      setTasks(previousTasks => [...previousTasks, savedTask])

      setTaskName('')
      setTaskDate('')
      setTaskTime('')

      taskInputRef.current.focus()

    } catch (error) {
      console.error('Error adding task:', error)
      alert('Unable to save task. Please try again.')
    }
  }


  // Keyboard navigation in main form
  function handleTaskNameKey(event) {

    if (event.key === 'Enter') {
      event.preventDefault()
      dateInputRef.current.focus()
    }
  }

  function handleDateKey(event) {

    if (event.key === 'Enter') {
      event.preventDefault()
      timeInputRef.current.focus()
    }
  }

  function handleTimeKey(event) {

    if (event.key === 'Enter') {
      event.preventDefault()
      taskFormRef.current.requestSubmit()
    }
  }


  // Filter tasks
  function filterTasks(status) {
    setCurrentFilter(status)
  }


  // Complete or undo a task
  async function toggleTask(id) {

    const task = tasks.find(task => task.id === id)

    if (!task) return

    try {

      const response = await fetch(`${API_URL}${id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          completed: !task.completed
        })
      })

      if (!response.ok) {
        throw new Error('Failed to update task')
      }

      const updatedTask = await response.json()

      setTasks(previousTasks =>
        previousTasks.map(task =>
          task.id === id ? updatedTask : task
        )
      )

    } catch (error) {
      console.error('Error updating task:', error)
      alert('Unable to update task.')
    }
  }


  // Start editing a task
  function editTask(task) {

    setEditingId(task.id)

    setEditName(task.name)
    setEditDate(task.date || '')
    setEditTime(task.time ? task.time.slice(0, 5) : '')

    setTimeout(() => {
      editNameRef.current?.focus()
    }, 0)
  }


  // Save edited task
  async function saveEdit(id) {

    const updatedName = editName.trim()

    if (updatedName === '') {
      alert('Task cannot be empty!')
      editNameRef.current?.focus()
      return
    }

    if (updatedName.length > 100) {
      alert('Task cannot exceed 100 characters!')
      editNameRef.current?.focus()
      return
    }

    if (editDate === '') {
      alert('Please select a date!')
      editDateRef.current?.focus()
      return
    }

    if (editTime === '') {
      alert('Please select a time!')
      editTimeRef.current?.focus()
      return
    }

    const updatedData = {
      name: updatedName,
      date: editDate,
      time: editTime
    }

    try {

      const response = await fetch(`${API_URL}${id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedData)
      })

      if (!response.ok) {
        throw new Error('Failed to edit task')
      }

      const updatedTask = await response.json()

      setTasks(previousTasks =>
        previousTasks.map(task =>
          task.id === id ? updatedTask : task
        )
      )

      setEditingId(null)

    } catch (error) {
      console.error('Error editing task:', error)
      alert('Unable to save changes.')
    }
  }


  // Cancel editing
  function cancelEdit() {
    setEditingId(null)
  }


  // Keyboard navigation while editing
  function handleEditNameKey(event) {

    if (event.key === 'Enter') {
      event.preventDefault()
      editDateRef.current.focus()
    }

    if (event.key === 'Escape') {
      cancelEdit()
    }
  }

  function handleEditDateKey(event) {

    if (event.key === 'Enter') {
      event.preventDefault()
      editTimeRef.current.focus()
    }

    if (event.key === 'Escape') {
      cancelEdit()
    }
  }

  function handleEditTimeKey(event) {

    if (event.key === 'Enter') {
      event.preventDefault()
      saveEdit(editingId)
    }

    if (event.key === 'Escape') {
      cancelEdit()
    }
  }


  // Delete a task
  async function deleteTask(id) {

    if (window.confirm('Are you sure you want to delete this task?')) {

      try {

        const response = await fetch(`${API_URL}${id}/`, {
          method: 'DELETE'
        })

        if (!response.ok) {
          throw new Error('Failed to delete task')
        }

        setTasks(previousTasks =>
          previousTasks.filter(task => task.id !== id)
        )

      } catch (error) {
        console.error('Error deleting task:', error)
        alert('Unable to delete task.')
      }
    }
  }


  // Clear completed tasks
  async function clearCompletedTasks() {

    const completedTasks = tasks.filter(task => task.completed)

    if (completedTasks.length === 0) {
      alert('No completed tasks to clear!')
      return
    }

    if (window.confirm('Delete all completed tasks?')) {

      try {

        await Promise.all(
          completedTasks.map(async task => {

            const response = await fetch(`${API_URL}${task.id}/`, {
              method: 'DELETE'
            })

            if (!response.ok) {
              throw new Error('Failed to delete completed task')
            }
          })
        )

        setTasks(previousTasks =>
          previousTasks.filter(task => !task.completed)
        )

      } catch (error) {
        console.error('Error clearing completed tasks:', error)
        alert('Unable to clear all completed tasks. Please refresh the page.')
      }
    }
  }


  // Update task statistics
  const total = tasks.length

  const completed = tasks.filter(
    task => task.completed
  ).length

  const pending = total - completed


  // Sort tasks by date and time
  const sortedTasks = [...tasks].sort((a, b) => {

    const dateTimeA =
      `${a.date || '9999-12-31'} ${a.time || '23:59'}`

    const dateTimeB =
      `${b.date || '9999-12-31'} ${b.time || '23:59'}`

    return dateTimeA.localeCompare(dateTimeB)
  })


  // Apply selected filter
  const filteredTasks = sortedTasks.filter(task => {

    if (currentFilter === 'pending') {
      return !task.completed
    }

    if (currentFilter === 'completed') {
      return task.completed
    }

    return true
  })


  // Get today's date
  function getTodayDate() {

    const today = new Date()

    return (
      today.getFullYear() + '-' +
      String(today.getMonth() + 1).padStart(2, '0') + '-' +
      String(today.getDate()).padStart(2, '0')
    )
  }


  // Get task status
  function getTaskStatus(task) {

    if (!task.date || !task.time || task.completed) {
      return null
    }

    const taskDateTime = new Date(
      `${task.date}T${task.time}`
    )

    const currentDateTime = new Date()

    const todayDate = getTodayDate()

    if (taskDateTime < currentDateTime) {
      return {
        text: 'Overdue',
        className: 'overdue-label'
      }
    }

    if (task.date === todayDate) {
      return {
        text: "Today's Task",
        className: 'today-label'
      }
    }

    if (task.date > todayDate) {
      return {
        text: 'Upcoming',
        className: 'upcoming-label'
      }
    }

    return null
  }


  return (

    <div className="container">

      {/* Header */}
      <header>
        <h1>My To-Do List</h1>
        <p>Organize your day, one task at a time.</p>
      </header>


      {/* Task Input Form */}
      <form
        className="task-input"
        id="taskForm"
        ref={taskFormRef}
        onSubmit={addTask}
      >

        <input
          id="taskInput"
          ref={taskInputRef}
          type="text"
          placeholder="Enter your task..."
          aria-label="Task name"
          maxLength={100}
          value={taskName}
          onChange={event => setTaskName(event.target.value)}
          onKeyDown={handleTaskNameKey}
        />

        <input
          id="taskDate"
          ref={dateInputRef}
          type="date"
          aria-label="Task date"
          value={taskDate}
          onChange={event => setTaskDate(event.target.value)}
          onKeyDown={handleDateKey}
        />

        <input
          id="taskTime"
          ref={timeInputRef}
          type="time"
          aria-label="Task time"
          value={taskTime}
          onChange={event => setTaskTime(event.target.value)}
          onKeyDown={handleTimeKey}
        />

        <button type="submit">
          Add Task
        </button>

      </form>


      {/* Task Summary */}
      <div className="task-summary">

        <div>
          <h3 id="totalTasks">{total}</h3>
          <p>Total Tasks</p>
        </div>

        <div>
          <h3 id="completedTasks">{completed}</h3>
          <p>Completed</p>
        </div>

        <div>
          <h3 id="pendingTasks">{pending}</h3>
          <p>Pending</p>
        </div>

      </div>


      {/* Task Section */}
      <div className="task-section">

        <h2>My Tasks</h2>


        {/* Filters */}
        <div className="task-filters">

          <button
            type="button"
            className={currentFilter === 'all' ? 'active' : ''}
            onClick={() => filterTasks('all')}
          >
            All
          </button>

          <button
            type="button"
            className={currentFilter === 'pending' ? 'active' : ''}
            onClick={() => filterTasks('pending')}
          >
            Pending
          </button>

          <button
            type="button"
            className={currentFilter === 'completed' ? 'active' : ''}
            onClick={() => filterTasks('completed')}
          >
            Completed
          </button>

        </div>


        {/* Clear Completed */}
        <button
          type="button"
          className="clear-btn"
          onClick={clearCompletedTasks}
        >
          Clear Completed Tasks
        </button>


        {/* Display Tasks */}
        <ul id="taskList">

          {loading ? (

            <li className="empty-message">
              Loading tasks...
            </li>

          ) : filteredTasks.length === 0 ? (

            <li className="empty-message">
              No tasks to display!
            </li>

          ) : (

            filteredTasks.map(task => {

              const status = getTaskStatus(task)

              return (

                <li key={task.id}>

                  {editingId === task.id ? (

                    /* Edit Mode */
                    <>

                      <div className="task-details">

                        <input
                          ref={editNameRef}
                          type="text"
                          className="edit-input"
                          value={editName}
                          maxLength={100}
                          onChange={event => setEditName(event.target.value)}
                          onKeyDown={handleEditNameKey}
                        />

                        <input
                          ref={editDateRef}
                          type="date"
                          value={editDate}
                          onChange={event => setEditDate(event.target.value)}
                          onKeyDown={handleEditDateKey}
                        />

                        <input
                          ref={editTimeRef}
                          type="time"
                          value={editTime}
                          onChange={event => setEditTime(event.target.value)}
                          onKeyDown={handleEditTimeKey}
                        />

                      </div>


                      <div className="task-actions">

                        <button
                          type="button"
                          className="complete-btn"
                          onClick={() => saveEdit(task.id)}
                        >
                          Save
                        </button>

                        <button
                          type="button"
                          className="delete-btn"
                          onClick={cancelEdit}
                        >
                          Cancel
                        </button>

                      </div>

                    </>

                  ) : (

                    /* Normal Task Display */
                    <>

                      <div className="task-details">

                        {status && (
                          <span className={status.className}>
                            {status.text}
                          </span>
                        )}

                        <span className={`task-text ${task.completed ? 'completed' : ''}`}>
                          {task.name}
                        </span>

                        <p className="task-schedule">
                          {task.date || 'No date'} | {task.time ? task.time.slice(0, 5) : 'No time'}
                        </p>

                      </div>


                      {/* Task Action Buttons */}
                      <div className="task-actions">

                        <button
                          type="button"
                          className="complete-btn"
                          onClick={() => toggleTask(task.id)}
                        >
                          {task.completed ? 'Undo' : 'Done'}
                        </button>

                        <button
                          type="button"
                          className="edit-btn"
                          onClick={() => editTask(task)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => deleteTask(task.id)}
                        >
                          Delete
                        </button>

                      </div>

                    </>

                  )}

                </li>

              )
            })

          )}

        </ul>

      </div>


      {/* Footer */}
      <footer>
        <p>Stay focused. Get things done!</p>
      </footer>

    </div>

  )
}

export default App