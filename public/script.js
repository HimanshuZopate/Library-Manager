const API_URL = '/api/books';
const bookForm = document.getElementById('book-form');
const bookList = document.getElementById('book-list');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const formTitle = document.getElementById('form-title');

// State to track if we are editing
let isEditing = false;

// --- FUNCTIONS ---

// 1. READ: Fetch and display books
async function fetchBooks() {
    const response = await fetch(API_URL);
    const books = await response.json();
    renderBooks(books);
}

function renderBooks(books) {
    bookList.innerHTML = '';

    if (!books.length) {
        bookList.innerHTML = `
            <div class="book-card" style="grid-column: 1 / -1; text-align:center;">
                <h3>No books yet ✨</h3>
                <p>Add your first book to start building your glowing library.</p>
            </div>
        `;
        return;
    }

    books.forEach(book => {
        const statusClass = book.status.toLowerCase().replace(/\s+/g, '-');
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
            <h3>${book.title}</h3>
            <p><strong>Author:</strong> ${book.author}</p>
            <span class="status-badge status-${statusClass}">${book.status}</span>
            <div class="actions">
                <button class="edit-btn" onclick="startEdit(${book.id})">Edit</button>
                <button class="delete-btn" onclick="deleteBook(${book.id})">Delete</button>
            </div>
        `;
        bookList.appendChild(card);
    });
}

// 2. CREATE & UPDATE: Handle Form Submit
bookForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('book-id').value;
    const title = document.getElementById('title').value;
    const author = document.getElementById('author').value;
    const status = document.getElementById('status').value;

    const bookData = { title, author, status };

    if (isEditing) {
        // Update Logic
        await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookData)
        });
        resetForm();
    } else {
        // Create Logic
        await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookData)
        });
        bookForm.reset();
    }

    fetchBooks(); // Refresh list
});

// 3. DELETE: Remove book
async function deleteBook(id) {
    if(confirm('Are you sure you want to delete this book?')) {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        fetchBooks();
    }
}

// Helper: Prepare form for editing
window.startEdit = async (id) => {
    // Fetch specific book details to fill form (or find in local DOM)
    // For simplicity, we will just find it in the current list state if we had it, 
    // but fetching is safer for data consistency.
    const response = await fetch(API_URL);
    const books = await response.json();
    const book = books.find(b => b.id === id);

    if (book) {
        document.getElementById('book-id').value = book.id;
        document.getElementById('title').value = book.title;
        document.getElementById('author').value = book.author;
        document.getElementById('status').value = book.status;

        isEditing = true;
        formTitle.innerText = "Edit Book";
        submitBtn.innerText = "Update Book";
        cancelBtn.classList.remove('hidden');
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });

        document.querySelector('.form-card')?.classList.add('active-edit');
    }
};

// Helper: Reset form to "Add" mode
function resetForm() {
    isEditing = false;
    document.getElementById('book-id').value = '';
    bookForm.reset();
    formTitle.innerText = "Add New Book";
    submitBtn.innerText = "Add Book";
    cancelBtn.classList.add('hidden');
    document.querySelector('.form-card')?.classList.remove('active-edit');
}

cancelBtn.addEventListener('click', resetForm);

// Initial Load
fetchBooks();
