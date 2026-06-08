require('dotenv').config();
const express = require('express');
const { engine } = require('express-handlebars');
const path = require('path');
const multer = require('multer');
const sequelize = require('./config/database');
const { Artista, Cancion } = require('./models/index');

const app = express();
const PORT = process.env.PORT || 3000;

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten imagenes'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

app.use((req, res, next) => {
  req.upload = upload;
  next();
});

app.engine('hbs', engine({
  layoutsDir: path.join(__dirname, 'views', 'layouts'),
  partialsDir: path.join(__dirname, 'views', 'partials'),
  defaultLayout: 'main',
  extname: '.hbs',
  helpers: {
    hasImage: (imagen) => imagen && imagen !== null,
    eq: (a, b) => a === b
  }
}));

app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Rutas
const apiRoutes = require('./routes/api');
const webRoutes = require('./routes/web');

app.use('/api', apiRoutes);
app.use('/', webRoutes);

// Iniciar servidor
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('Conexion a PostgreSQL establecida');
    
    await sequelize.sync({ alter: true });
    console.log('Modelos sincronizados');
    
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('No se pudo conectar a la base de datos:', error);
  }
}

startServer();

module.exports = app;