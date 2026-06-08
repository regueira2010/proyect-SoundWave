const express = require('express');
const router = express.Router();
const viewsController = require('../controllers/views.Controller');
const upload = require('../config/multer');

// Vistas principales
router.get('/artista/nuevo', viewsController.formularioNuevoArtista);
router.get('/artista/:id/editar', viewsController.formularioEditarArtista);
router.get('/artista/:id/cancion/nueva', viewsController.formularioNuevaCancion);
router.get('/artista/:id', viewsController.detalleArtista);
router.get('/shuffle', viewsController.shuffle);
router.get('/', viewsController.home);

// Formularios
router.post('/artista', upload.single('imagen'), viewsController.crearArtista);
router.post('/artista/:id/editar', upload.single('imagen'), viewsController.actualizarArtista);
router.post('/artista/:id/cancion', viewsController.crearCancion);
router.post('/cancion/:id/reproducir', viewsController.reproducirCancionApi);

// Ruta para sumar reproducciones
router.post('/api/reproducir/:id', viewsController.reproducirCancionApi);

// Eliminar
router.post('/artista/:id/eliminar', viewsController.eliminarArtista);
router.post('/cancion/:id/eliminar', viewsController.eliminarCancion);

module.exports = router;