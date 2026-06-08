const express = require('express');
const router = express.Router();
const { listar, obtener, crear, actualizar , eliminar} = require('../controllers/artistas.Controller');
const { getAllCanciones, getCancionById, createCancionArtista, deleteCancion, updateCancion } = require('../controllers/cancion.Controller');
const upload = require('../config/multer');

// Rutas de artistas
router.get('/artistas', listar);
router.get('/artistas/:id', obtener);
router.post('/artistas', upload.single('imagen'), crear);
router.put('/artistas/:id', upload.single('imagen'), actualizar);
router.delete('/artistas/:id', eliminar);

// Rutas de canciones
router.get('/artistas/:id/canciones', getCancionById);
router.post('/artistas/:id/canciones', createCancionArtista);
router.get('/canciones', getAllCanciones);
router.put('/cancion/:id', updateCancion);
router.delete('/cancion/:id', deleteCancion);

module.exports = router;