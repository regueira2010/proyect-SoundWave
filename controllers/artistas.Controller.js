const { Artista, Cancion } = require('../models/index');
const path = require('path');
const fs = require('fs');

// GET /api/artistas -> lista todos 
exports.listar = async (req, res) => {
  try {
    const artistas = await Artista.findAll();
    res.json(artistas);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los artistas' });
  }
};

// GET /api/artistas/:id -> Obtener artista por su id con sus canciones
exports.obtener = async (req, res) => {
  try {
    const artista = await Artista.findByPk(req.params.id);
    if (!artista) return res.status(404).json({ error: 'Artista No encontrado' });
    res.json(artista);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el artista' });
  }
};

// POST /api/artistas -> crea un artista
exports.crear = async (req, res) => {
  try {
    const { nombre, genero, pais } = req.body;
    
    // Validación básica (Estado 400)
    if (!nombre || !genero || !pais) {
      return res.status(400).json({ error: 'Datos inválidos. Los campos nombre, genero y pais son obligatorios.' });
    }
    
    // NUEVO: guardar la ruta de la imagen si se subió una
    let imagenPath = null;
    if (req.file) {
      imagenPath = '/uploads/' + req.file.filename;
    }
    
    const artista = await Artista.create({ 
      nombre, 
      genero, 
      pais,
      imagen: imagenPath
    });
    
    res.status(201).json(artista);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al crear el artista' });
  }
};

// PUT /api/artistas/:id -> actualiza artista según su id
exports.actualizar = async (req, res) => {
  try {
    const artista = await Artista.findByPk(req.params.id);
    if (!artista) return res.status(404).json({ error: 'Artista No encontrado' });
    
    const datosActualizar = { ...req.body };
    
    if (req.file) {
      if (artista.imagen) {
        const oldImagePath = path.join(__dirname, '..', 'public', artista.imagen);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      datosActualizar.imagen = '/uploads/' + req.file.filename;
    }
    
    await artista.update(datosActualizar);
    res.json(artista);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al actualizar el artista' });
  }
};

// DELETE /api/artistas/:id -> elimina artista por id
exports.eliminar = async (req, res) => {
  try {
    const artista = await Artista.findByPk(req.params.id);
    if (!artista) return res.status(404).json({ error: 'No encontrado' });
    
    if (artista.imagen) {
      const imagePath = path.join(__dirname, '..', 'public', artista.imagen);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    
    await artista.destroy();
    res.json({ mensaje: 'Artista Eliminado' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al eliminar el artista' });
  }
};