#
# Initialize project
npm init -y

# Install all necessary dependencies
npm install express mongoose dotenv bcryptjs jsonwebtoken multer cloudinary axios cors

# Install nodemon for development auto-restarts
npm install nodemon --save-dev
#
Script in package.json:
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js"
}
#
Structure
backend/
│
├── src/
│   ├── config/                  
│   │   ├── db.js                
│   │   │   # Connect to MongoDB using mongoose
│   │   │   # Handles database connection and error logging
│   │   │
│   │   └── cloudinary.js        
│   │       # Configure Cloudinary (API key, secret, cloud name)
│   │       # Used for uploading and deleting images
│   │
│   ├── models/                  
│   │   ├── user.model.js        
│   │   │   # User schema:
│   │   │   # name, email, password (hashed), phone (optional)
│   │   │   # avatar (url + public_id from Cloudinary)
│   │   │   # role (user/admin)
│   │   │
│   │   ├── product.model.js     
│   │   │   # Product schema:
│   │   │   # name, description, price, stock
│   │   │   # images (array: url + public_id)
│   │   │   # category reference (ObjectId)
│   │   │
│   │   ├── category.model.js    
│   │   │   # Category schema:
│   │   │   # name (unique recommended), description
│   │   │   # optional image (Cloudinary)
│   │   │
│   │   ├── cart.model.js      
│   │   │   # Cart schema:
│   │   │   # one cart per user
│   │   │   # items: product + quantity
│   │   │   # used before creating order
│   │   │
│   │   ├── order.model.js       
│   │   │   # Order schema:
│   │   │   # user reference
│   │   │   # items (product + quantity)
│   │   │   # total price
│   │   │   # status: pending, paid, shipped, completed, cancelled
│   │   │
│   │   └── payment.model.js     
│   │       # Payment schema:
│   │       # amount, method (Bakong, ABA, COD)
│   │       # status (pending, success, failed)
│   │       # transactionId
│   │       # order reference
│   │
│   ├── controllers/             
│   │   ├── auth.controller.js   
│   │   │   # Handle authentication logic:
│   │   │   # register, login
│   │   │   # get profile
│   │   │   # update profile + avatar (delete old image in Cloudinary)
│   │   │
│   │   ├── product.controller.js
│   │   │   # Product business logic:
│   │   │   # create/update/delete product (admin only)
│   │   │   # upload multiple images
│   │   │   # delete images from Cloudinary when updating/deleting
│   │   │
│   │   ├── category.controller.js
│   │   │   # Category logic:
│   │   │   # CRUD category
│   │   │   # manage category images
│   │   │
│   │   ├── cart.controller.js   
│   │   │   # Cart logic:
│   │   │   # add to cart
│   │   │   # update quantity
│   │   │   # remove item
│   │   │   # clear cart
│   │   │   # used before checkout
│   │   │
│   │   ├── order.controller.js  
│   │   │   # Order logic:
│   │   │   # create order from cart
│   │   │   # check stock before creating
│   │   │   # reduce stock
│   │   │   # update order status (admin)
│   │   │
│   │   └── payment.controller.js
│   │       # Payment logic:
│   │       # integrate Bakong API
│   │       # create payment request
│   │       # verify transaction
│   │       # update order status to "paid"
│   │
│   ├── routes/                  
│   │   ├── auth.routes.js       
│   │   │   # Routes:
│   │   │   # /api/auth/register
│   │   │   # /api/auth/login
│   │   │   # /api/auth/profile
│   │   │
│   │   ├── product.routes.js    
│   │   │   # Routes:
│   │   │   # /api/products
│   │   │   # public: get products
│   │   │   # admin: create/update/delete
│   │   │
│   │   ├── category.routes.js   
│   │   │   # Routes:
│   │   │   # /api/categories
│   │   │
│   │   ├── cart.routes.js       
│   │   │   # Routes:
│   │   │   # /api/cart
│   │   │   # add, update, remove, clear cart
│   │   │
│   │   ├── order.routes.js      
│   │   │   # Routes:
│   │   │   # /api/orders
│   │   │   # user: create order, view own orders
│   │   │   # admin: manage all orders
│   │   │
│   │   └── payment.routes.js    
│   │       # Routes:
│   │       # /api/payments
│   │       # handle payment process
│   │
│   ├── middleware/              
│   │   ├── auth.middleware.js   
│   │   │   # Protect routes using JWT
│   │   │   # attach user to request
│   │   │   # admin role check
│   │   │
│   │   └── error.middleware.js  
│   │       # Global error handler
│   │       # catch all errors and return clean response
│   │
│   ├── services/                
│   │   ├── upload.service.js    
│   │   │   # Reusable Cloudinary functions:
│   │   │   # upload image
│   │   │   # delete image
│   │   │
│   │   └── bakong.service.js    
│   │       # Handle communication with Bakong API
│   │       # create payment request
│   │       # verify payment status
│   │
│   ├── utils/                   
│   │   └── generateToken.js     
│   │       # Generate JWT token for authentication
│   │
│   └── app.js                   
│       # Initialize Express app
│       # use middlewares (json, cors)
│       # connect routes (/api/*)
│
├── server.js                    
│   # Entry point
│   # connect DB
│   # start server
│
├── .env                         
│   # Store environment variables (secret keys, DB, APIs)
│
├── package.json                 
│   # Project dependencies and scripts
│
└── README.md                    
    # Documentation of the project
