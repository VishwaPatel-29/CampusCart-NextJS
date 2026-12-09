
# 🎓 CampusCart – Student Marketplace

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-Framework-black?style=for-the-badge&logo=next.js" />
  <img src="https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react" />
  <img src="https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?style=for-the-badge&logo=tailwindcss" />
</p>

<p align="center">
  <b>Buy • Sell • Connect • Save 💚</b>
  <br />
  A student-focused marketplace to make buying and selling second-hand products easier, smarter, and more affordable.
</p>

---

## 🌟 About CampusCart

**CampusCart** is a student-focused online marketplace designed to help students buy and sell second-hand products within their community.

Students often have books, notes, electronics, furniture, and other useful items they no longer need. At the same time, other students are searching for affordable alternatives.

CampusCart connects these students through one simple platform where they can explore listings, sell their products, save favorites, and contact sellers.

🎯 **Our Mission:** Make student-to-student trading simple, affordable, and accessible.

---

## ✨ Features

### 🛍️ Marketplace
- Browse available student product listings.
- Explore products across different categories.
- Search for products easily.
- View product details and pricing.
- Sort and filter product listings.

### 📦 Sell Products
- Create product listings.
- Add product descriptions and pricing.
- Select product categories and conditions.
- Manage product information.

### ❤️ Favorites
- Save interesting products to favorites.
- Easily revisit saved listings.
- Keep track of products you like.

### 💬 Enquiries
- Send enquiries to sellers.
- Ask questions about listed products.
- Submit offers where supported.
- Track enquiry information.

### 🎨 User Interface
- Clean and modern design.
- Responsive layouts.
- Easy-to-use navigation.
- Student-friendly experience.

---

## 🗂️ Product Categories

CampusCart supports categories such as:

| 📁 Category | 📝 Examples |
|---|---|
| 📚 Books & Notes | Textbooks, study materials, notes |
| 💻 Electronics | Laptops, calculators, accessories |
| 🪑 Furniture | Chairs, tables, shelves |
| 🎒 Accessories | Bags, stationery, daily-use items |

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| ⚛️ React.js | User interface |
| ▲ Next.js | Full-stack framework |
| 🎨 Tailwind CSS | Styling and responsive design |
| 🟢 Supabase | Backend database and data management |
| 📦 JavaScript / TypeScript | Application development |
| 🔧 Git & GitHub | Version control |

---

## 📸 Application Preview

> Add your application screenshots here after capturing them.

<!-- Replace the image paths with your actual screenshots -->

<!--
<p align="center">
  <img src="screenshots/home.png" width="80%" alt="CampusCart Home Page" />
  <br />
  <i>🏠 CampusCart Home Page</i>
</p>

<p align="center">
  <img src="screenshots/marketplace.png" width="80%" alt="CampusCart Marketplace" />
  <br />
  <i>🛍️ CampusCart Marketplace</i>
</p>
-->

---

## 🚀 Getting Started

Follow these steps to run CampusCart locally.

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/CampusCart.git
```

### 2️⃣ Navigate to the Project

```bash
cd CampusCart
```

### 3️⃣ Install Dependencies

```bash
npm install
```

### 4️⃣ Configure Environment Variables

Create a file named `.env.local` in the root directory.

Add the following variables:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_secret_key
PEXELS_API_KEY=
```

🔐 **Important Security Notes:**
- Replace the placeholder values with your actual credentials.
- Keep your Supabase secret key private.
- Never upload `.env.local` to GitHub.
- Never expose the service role key in frontend code.
- The Pexels API key is optional if you are not using Pexels.

### 5️⃣ Configure Supabase

1. Create a project at [Supabase](https://supabase.com/).
2. Open your project's SQL Editor.
3. Create the database tables required by the application.
4. Configure the project URL and secret key in `.env.local`.

The application uses these main database tables:

- `products` – Stores product listings.
- `favorites` – Stores users' favorite products.
- `enquiries` – Stores buyer enquiries and offers.

### 6️⃣ Start the Development Server

```bash
npm run dev
```

### 7️⃣ Open the Application

Visit:

```text
http://localhost:3000
```

🎉 CampusCart is now running locally!

---

## 📁 Project Structure

```text
CampusCart/
│
├── public/                  # Static assets
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── products/    # Product APIs
│   │   │   ├── favorites/   # Favorites APIs
│   │   │   └── enquiries/   # Enquiry APIs
│   │   │
│   │   ├── marketplace/     # Marketplace pages
│   │   ├── sell/             # Sell product page
│   │   ├── register/         # Registration page
│   │   └── ...               # Other application pages
│   │
│   └── lib/
│       └── supabase.js       # Supabase configuration
│
├── .env.local               # Private environment variables
├── .gitignore
├── package.json
└── README.md
```

*Note: This is a simplified overview. Your actual project may contain additional folders and files.*

---

## 🔗 Important Links

| Resource | Link |
|---|---|
| 🌐 Live Demo | Add your deployed website URL |
| 💻 GitHub Repository | Add your repository URL |
| 🗄️ Supabase | https://supabase.com/ |
| ⚛️ Next.js Documentation | https://nextjs.org/docs |

---

## 🔮 Future Improvements

Some features that could be added in future versions:

- 🔐 Secure student authentication.
- 👤 User profile management.
- 📩 Real-time messaging between buyers and sellers.
- 🔔 Notifications for new enquiries.
- ⭐ Product ratings and reviews.
- 💳 Online payment integration.
- 📱 Improved mobile experience.
- 🛡️ Admin dashboard and product moderation.

---

## 🤝 Contributing

Contributions, ideas, and suggestions are welcome!

1. Fork this repository.
2. Create a new branch.
3. Make your changes.
4. Commit your changes.
5. Push your branch.
6. Submit a Pull Request.

---

## 👨‍💻 Developer

**Vishwa Patel**

🎓 Computer Engineering Student  
💻 Full Stack Developer

- 🐙 GitHub: [VishwaPatel-29](https://github.com/VishwaPatel-29)
- 💼 LinkedIn: [Connect with me](https://www.linkedin.com/in/vishwa-patel-8664473a0/)
- 🌐 Portfolio: [Visit Portfolio](https://vishwapatel-portfolio.vercel.app/)

---

## 📄 License

This project is developed for educational and learning purposes.

---

<p align="center">
  Made with 💚 by <b>Vishwa Patel</b>
  <br />
  <b>CampusCart – Making Campus Trading Easier! 🎓</b>
</p>
