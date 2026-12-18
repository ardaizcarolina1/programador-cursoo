var express = require('express');
var router = express.Router();
var novedadesModel = require('../../models/novedadesModel');

var util = require('util');
var cloudinary = require('cloudinary').v2;
var uploader = util.promisify(cloudinary.uploader.upload);
var destroy = util.promisify(cloudinary.uploader.destroy);

// buscador
router.get('/', async function (req, res, next) {
    var novedades;
    if (req.query.q === undefined) {
        novedades = await novedadesModel.getNovedades();
    } else {
        novedades = await novedadesModel.buscarPizzas(req.query.q);
    }

    novedades = novedades.map(novedad => {
        if (novedad.img_id && novedad.img_id.includes('.')) {
            // foto local vieja (margherita.jpg)
            return { ...novedad, imagen: '/images/' + novedad.img_id };
        } else if (novedad.img_id) {
            // foto subida a Cloudinary
            return {
                ...novedad,
                imagen: cloudinary.url(novedad.img_id, { width: 100, height: 100, crop: 'fill' })
            };
        } else {
            return { ...novedad, imagen: '' };
        }
    });

    res.render('admin/novedades', {
        layout: 'admin/layout',
        usuario: req.session.nombre,
        novedades,
        is_search: req.query.q !== undefined,
        q: req.query.q
    });
});

// Eliminar
router.get('/eliminar/:id', async (req, res, next) => {
    var id = req.params.id;

    let pizza = await novedadesModel.getPizzaById(id);

    // solo se borra de Cloudinary si no es una foto local (margherita.jpg)
    if (pizza && pizza.img_id && !pizza.img_id.includes('.')) {
        await destroy(pizza.img_id);
    }

    await novedadesModel.deleteNovedadById(id);
    res.redirect('/admin/novedades');
});

// Mostrar formulario de agregar
router.get('/agregar', function (req, res, next) {
    res.render('admin/agregar', { layout: 'admin/layout' });
});

// Guardar la pizza nueva
router.post('/agregar', async (req, res, next) => {
    try {
        var img_id = '';
        if (req.files && Object.keys(req.files).length > 0) {
            var imagen = req.files.imagen;
            img_id = (await uploader(imagen.tempFilePath)).public_id;
        }

        if (req.body.nombre != "" && req.body.ingredientes != "" && req.body.precio != "") {
            await novedadesModel.insertPizza({
                nombre: req.body.nombre,
                img_id: img_id,
                ingredientes: req.body.ingredientes,
                precio: req.body.precio
            });
            res.redirect('/admin/novedades');
        } else {
            res.render('admin/agregar', {
                layout: 'admin/layout',
                error: true,
                message: 'Todos los campos son requeridos'
            });
        }
    } catch (error) {
        console.log(error);
        res.render('admin/agregar', {
            layout: 'admin/layout',
            error: true,
            message: 'No se cargó la pizza'
        });
    }
});

// Mostrar formulario de modificar
router.get('/modificar/:id', async (req, res, next) => {
    const id = req.params.id;
    const pizza = await novedadesModel.getPizzaById(id);

    res.render('admin/modificar', {
        layout: 'admin/layout',
        pizza
    });
});

// Guardar los cambios
router.post('/modificar', async (req, res, next) => {
    try {
        let img_id = req.body.img_original;
        let borrar_img_vieja = false;

        if (req.body.img_delete === "1") {
            img_id = '';
            borrar_img_vieja = true;
        } else {
            if (req.files && Object.keys(req.files).length > 0) {
                var imagen = req.files.imagen;
                img_id = (await uploader(imagen.tempFilePath)).public_id;
                borrar_img_vieja = true;
            }
        }

        // solo se borra de Cloudinary si la foto vieja no es una local (margherita.jpg)
        if (borrar_img_vieja && req.body.img_original && !req.body.img_original.includes('.')) {
            await destroy(req.body.img_original);
        }

        var obj = {
            nombre: req.body.nombre,
            img_id: img_id,
            ingredientes: req.body.ingredientes,
            precio: req.body.precio
        };

        await novedadesModel.updatePizzaById(obj, req.body.id);
        res.redirect('/admin/novedades');
    } catch (error) {
        console.log(error);
        res.render('admin/modificar', {
            layout: 'admin/layout',
            error: true,
            message: 'No se modificó la pizza',
            pizza: req.body
        });
    }
});

module.exports = router;

