const { Artista, Cancion } = require('../models/index');
const { Op } = require('sequelize');
const fs = require('fs');
const path = require('path');

const viewsController = {
  // Home - listado de artistas con filtro por genero y ranking 
  async home(req, res) {
    try {
      const { genero } = req.query;
      let whereCondition = {};
      
      if (genero && genero !== '') {
        whereCondition.genero = genero;
      }
      
      const artistas = await Artista.findAll({
        where: whereCondition,
        include: [{ model: Cancion, as: 'canciones' }]
      });
      
      const artistasPlanos = artistas.map(a => a.toJSON());
      
      const todosArtistas = await Artista.findAll();
      const generos = [...new Set(todosArtistas.map(a => a.genero))];
      
      const topCanciones = await Cancion.findAll({
        order: [['reproducciones', 'DESC']],
        limit: 10,
        include: [{ model: Artista, as: 'artista' }]
      });
      
      const topCancionesPlanos = topCanciones.map(c => c.toJSON());
      
      res.render('home', {
        title: 'SoundWave - Inicio',
        artistas: artistasPlanos,
        generos,
        generoSeleccionado: genero || '',
        topCanciones: topCancionesPlanos
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Error al cargar la pagina');
    }
  },
  
  // Detalle de artista con sus canciones
  async detalleArtista(req, res) {
    try {
      const { id } = req.params;
      
      const artista = await Artista.findByPk(id, {
        include: [{ model: Cancion, as: 'canciones' }]
      });
      
      if (!artista) {
        return res.status(404).send('Artista no encontrado');
      }
      
      const artistaPlano = artista.toJSON();
      
      let duracionTotalSegundos = 0;
      if (artistaPlano.canciones) {
        artistaPlano.canciones.forEach(cancion => {
          duracionTotalSegundos += cancion.duracion;
        });
      }
      
      const minutos = Math.floor(duracionTotalSegundos / 60);
      const segundos = duracionTotalSegundos % 60;
      const duracionTotal = `${minutos}:${segundos.toString().padStart(2, '0')}`;
      
      res.render('artistaDetalle', {
        title: `SoundWave - ${artistaPlano.nombre}`,
        artista: artistaPlano,
        duracionTotal
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Error al cargar el artista');
    }
  },
  
  // Formulario para nuevo artista
  formularioNuevoArtista(req, res) {
    res.render('artistaForm', {
      title: 'SoundWave - Nuevo Artista',
      artista: null,
      esNuevo: true
    });
  },
  
  // Formulario para editar artista
  async formularioEditarArtista(req, res) {
    try {
      const { id } = req.params;
      const artista = await Artista.findByPk(id);
      
      if (!artista) {
        return res.status(404).send('Artista no encontrado');
      }
      
      res.render('artistaForm', {
        title: `SoundWave - Editar ${artista.nombre}`,
        artista: artista.toJSON(),
        esNuevo: false
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Error al cargar el formulario');
    }
  },
  
  // Formulario para nueva cancion
  async formularioNuevaCancion(req, res) {
    try {
      const { id } = req.params;
      const artista = await Artista.findByPk(id);
      
      if (!artista) {
        return res.status(404).send('Artista no encontrado');
      }
      
      res.render('cancionForm', {
        title: `SoundWave - Nueva Cancion para ${artista.nombre}`,
        artista: artista.toJSON()
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Error al cargar el formulario');
    }
  },
  
  // Crear artista desde formulario
  async crearArtista(req, res) {
    try {
      const { nombre, genero, pais } = req.body;
      
      if (!nombre || !genero || !pais) {
        return res.status(400).send('Todos los campos son requeridos');
      }
      
      let imagenPath = null;
      if (req.file) {
        imagenPath = 'uploads/' + req.file.filename;
      }
      
      await Artista.create({ 
        nombre, 
        genero, 
        pais,
        imagen: imagenPath
      });
      
      res.redirect('/');
    } catch (error) {
      console.error(error);
      res.status(500).send('Error al crear el artista');
    }
  },
  
  // Actualizar artista desde formulario (CORREGIDO - misma ruta que crear)
  async actualizarArtista(req, res) {
    try {
      const { id } = req.params;
      const { nombre, genero, pais } = req.body;
      
      const artista = await Artista.findByPk(id);
      if (!artista) {
        return res.status(404).send('Artista no encontrado');
      }
      
      const datosActualizar = { nombre, genero, pais };
      
      if (req.file) {
        if (artista.imagen) {
          const oldImagePath = path.join(__dirname, '..', 'public', artista.imagen);
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
          }
        }
        datosActualizar.imagen = 'uploads/' + req.file.filename;
      }
      
      await artista.update(datosActualizar);
      res.redirect(`/artista/${id}`);
    } catch (error) {
      console.error(error);
      res.status(500).send('Error al actualizar el artista');
    }
  },
  
  // Crear cancion desde formulario
  async crearCancion(req, res) {
    try {
      const { id } = req.params;
      const { titulo, album, duracion } = req.body;
      
      const artista = await Artista.findByPk(id);
      if (!artista) {
        return res.status(404).send('Artista no encontrado');
      }
      
      await Cancion.create({
        titulo,
        album,
        duracion: parseInt(duracion),
        artistaId: id,
        reproducciones: 0
      });
      
      res.redirect(`/artista/${id}`);
    } catch (error) {
      console.error(error);
      res.status(500).send('Error al crear la cancion');
    }
  },
  
  // Incrementar reproducciones de una cancion
  async reproducirCancionApi(req, res) {
    try {
      const { id } = req.params;
      
      const cancion = await Cancion.findByPk(id);
      if (!cancion) {
        return res.status(404).json({ error: 'Cancion no encontrada' });
      }
      
      await cancion.increment('reproducciones');
      const cancionActualizada = await Cancion.findByPk(id);
      
      res.status(200).json({ 
        success: true, 
        reproducciones: cancionActualizada.reproducciones 
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Error al reproducir la cancion' });
    }
  },
  
  // Eliminar artista (elimina tambien la imagen)
  async eliminarArtista(req, res) {
    try {
      const { id } = req.params;
      
      const artista = await Artista.findByPk(id);
      if (!artista) {
        return res.status(404).send('Artista no encontrado');
      }
      
      // Eliminar la imagen asociada si existe
      if (artista.imagen) {
        const imagePath = path.join(__dirname, '..', 'public', artista.imagen);
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      }
      
      await artista.destroy();
      res.redirect('/');
    } catch (error) {
      console.error(error);
      res.status(500).send('Error al eliminar el artista');
    }
  },
  
  // Eliminar cancion
  async eliminarCancion(req, res) {
    try {
      const { id } = req.params;
      
      const cancion = await Cancion.findByPk(id);
      if (!cancion) {
        return res.status(404).send('Cancion no encontrada');
      }
      
      const artistaId = cancion.artistaId;
      await cancion.destroy();
      
      res.redirect(`/artista/${artistaId}`);
    } catch (error) {
      console.error(error);
      res.status(500).send('Error al eliminar la cancion');
    }
  },
  
  // Shuffle - Cancion aleatoria
  async shuffle(req, res) {
    try {
      const count = await Cancion.count();
      
      if (count === 0) {
        return res.render('shuffle', {
          title: 'SoundWave - Cancion Aleatoria',
          cancion: null
        });
      }
      
      const randomIndex = Math.floor(Math.random() * count);
      
      const cancion = await Cancion.findOne({
        offset: randomIndex,
        include: [{ model: Artista, as: 'artista' }]
      });
      
      res.render('shuffle', {
        title: 'SoundWave - Cancion Aleatoria',
        cancion: cancion ? cancion.toJSON() : null
      });
    } catch (error) {
      console.error(error);
      res.status(500).send('Error al obtener cancion aleatoria');
    }
  }
};

module.exports = viewsController;