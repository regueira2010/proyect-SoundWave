require('dotenv').config();
const express = require('express');
const { sequelize } = require('./models/index');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Importar rutas (cuando las creen tus compañeros)
// const apiRoutes = require('./routes/api');
// const webRoutes = require('./routes/web');
// app.use('/api', apiRoutes);
// app.use('/', webRoutes);

// Conectar a BD y levantar servidor
async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a PostgreSQL establecida');
    
    // Solo sincronizar si no hay tablas (modo desarrollo)
    await sequelize.sync({ alter: true });
    console.log('📦 Modelos sincronizados');
    
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ No se pudo conectar a la BD:', error);
  }
}

startServer();

module.exports = app;