
<div align="center">

# 🎓 CampusCart

### 🛍️ Your Campus. Your Marketplace. Your Community.

**Buy Smart. Sell Easy. Save More.**

A modern student-to-student marketplace where unused items find new owners.  
Making campus life more affordable, sustainable, and connected. 🌱

<br/>

![Next.js](https://img.shields.io/badge/Next.js-Full_Stack-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-UI-61DAFB?style=for-the-badge&logo=react)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?style=for-the-badge&logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss)

<br/>

[✨ Explore Features](#-features) •
[⚙️ Installation](#-getting-started) •
[🧰 Tech Stack](#-technology-stack) •
[👨‍💻 Developer](#-meet-the-developer)

</div>

---

## 🌈 What is CampusCart?

**CampusCart** is a student-focused online marketplace built to simplify buying and selling second-hand products.

From textbooks and notes to electronics, furniture, and accessories, students can discover affordable products and connect with other students.

Instead of letting useful items sit unused, CampusCart gives them a second life! ♻️

### 💡 The Idea

- 📚 Students need affordable study materials.
- 💻 Students have unused electronics and accessories.
- 🪑 Useful products often go to waste.
- 🤝 Finding interested buyers can be difficult.

**CampusCart brings buyers and sellers together in one convenient platform.**

---

## 🚀 Features

<table>
<tr>
<td width="50%">

### 🛍️ Smart Marketplace
- Browse available products.
- Explore product categories.
- Search for specific items.
- Sort and filter listings.
- View detailed product information.

</td>
<td width="50%">

### 📦 Easy Selling
- Create product listings.
- Add descriptions and prices.
- Select product categories.
- Specify product conditions.
- Manage product information.

</td>
</tr>
<tr>
<td width="50%">

### 💖 Saved Favorites
- Save interesting products.
- Access favorite listings.
- Revisit products easily.
- Keep track of items you like.

</td>
<td width="50%">

### 💬 Buyer Enquiries
- Contact sellers through enquiries.
- Ask questions about products.
- Submit price offers where supported.
- View enquiry information.

</td>
</tr>
</table>

---

## 🗃️ Explore Categories

| 🎯 Category | 🛒 What You Can Find |
|:---|:---|
| 📚 Books & Notes | Textbooks, notes, study materials |
| 💻 Electronics | Laptops, calculators, gadgets |
| 🪑 Furniture | Chairs, tables, study desks |
| 🎒 Accessories | Bags, stationery, useful accessories |

---

## 🎨 Built With

The technologies powering CampusCart:

| Technology | Role |
|:---|:---|
| ▲ **Next.js** | Full-stack application framework |
| ⚛️ **React.js** | Component-based user interface |
| 🎨 **Tailwind CSS** | Modern and responsive styling |
| 🟢 **Supabase** | Database and backend services |
| 🟨 **JavaScript / TypeScript** | Application development |
| 🐙 **Git & GitHub** | Version control and collaboration |

---

## 🖼️ Application Screenshots

<div align="center">

### 🏡 Home Page

<!-- Add your screenshot here -->
<!-- ![CampusCart Home](screenshots/home.png) -->

*Your marketplace starts here.*

### 🛒 Marketplace

<!-- ![CampusCart Marketplace](screenshots/marketplace.png) -->

*Discover products from your student community.*

### 📦 Sell Products

<!-- ![CampusCart Sell](screenshots/sell.png) -->

*Give your unused products a new home.*

</div>

> 📸 Screenshots can be added later by placing image files inside a `screenshots/` folder.

---

## ⚙️ Getting Started

Want to run CampusCart on your computer? Follow these steps!

### 📌 Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- [Git](https://git-scm.com/)
- A [Supabase](https://supabase.com/) account

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/VishwaPatel-29/CampusCart-NextJS.git
```

### 2️⃣ Navigate to the Project

```bash
cd CampusCart-NextJS/campuscart
```

### 3️⃣ Install Dependencies

```bash
npm install
```

### 4️⃣ Configure Environment Variables

Create a `.env.local` file inside the `campuscart` folder.

Add:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_secret_key
PEXELS_API_KEY=
```

🔐 **Security Matters!**

- Never upload `.env.local` to GitHub.
- Never expose your Supabase secret key in frontend code.
- Keep private credentials secure.
- Pexels API key is optional if Pexels integration is not used.

### 5️⃣ Set Up Supabase

1. Create a Supabase project.
2. Open the Supabase SQL Editor.
3. Create the database tables required by CampusCart.
4. Configure your project credentials in `.env.local`.

Main database tables:

- `products` – Product listings.
- `favorites` – Saved products.
- `enquiries` – Buyer enquiries and offers.

### 6️⃣ Start the Development Server

```bash
npm run dev
```

### 7️⃣ Open CampusCart

Visit:

```text
http://localhost:3000
```

<div align="center">

🎉 **You're ready to explore CampusCart!**

</div>

---

## 📂 Project Structure

```text
CampusCart-NextJS/
│
└── campuscart/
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
    │   │   ├── marketplace/     # Marketplace
    │   │   ├── sell/            # Sell products
    │   │   └── ...              # Other pages
    │   │
    │   └── lib/
    │       └── supabase.js      # Supabase setup
    │
    ├── .env.local               # Private credentials
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    └── README.md
```

*This is a simplified overview; your actual folder structure may contain additional files and directories.*

---

## 🔮 What's Next?

Potential improvements for future versions:

- 🔐 Secure student authentication.
- 👤 Student profile management.
- 💬 Real-time buyer-seller messaging.
- 🔔 Enquiry notifications.
- ⭐ Product ratings and reviews.
- 💳 Online payment integration.
- 🛡️ Admin dashboard and moderation.
- 📱 Enhanced mobile experience.

---

## 🤝 Contributing

Want to contribute to CampusCart?

Contributions and suggestions are welcome!

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Commit your updates.
5. Push your branch.
6. Open a Pull Request.

---

## 👨‍💻 Meet the Developer

<div align="center">

### **Vishwa Patel**

💻 Full Stack Developer | 🎓 Computer Engineering Student

Building practical solutions through code, creativity, and continuous learning.

<br/>

<a href="https://github.com/VishwaPatel-29">
  <img src="https://img.shields.io/badge/GitHub-VishwaPatel--29-181717?style=for-the-badge&logo=github" />
</a>

<a href="https://www.linkedin.com/in/vishwa-patel-8664473a0/">
  <img src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin" />
</a>

<a href="https://vishwapatel-portfolio.vercel.app/">
  <img src="https://img.shields.io/badge/Portfolio-Visit-8A2BE2?style=for-the-badge&logo=vercel" />
</a>

</div>

---

## 📜 License

This project is developed for educational and learning purposes.

---

<div align="center">

### 💚 Made with passion, powered by code.

**CampusCart — Don't Waste It. Rehome It. ♻️**

⭐ If you find this project interesting, consider giving it a star!

</div>
