var express = require('express');
var router = express.Router();
var novedadesModel = require('../../models/novedadesModel');

// Listado
router.get('/', async function (req, res, next) {
    const novedades = await novedadesModel.getNovedades();

    res.render('admin/novedades', {
        layout: 'admin/layout',
        usuario: req.session.nombre,
        novedades
    });
});

// Eliminar
router.get('/eliminar/:id', async (req, res, next) => {
    const id = req.params.id;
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
        if (req.body.nombre != "" && req.body.ingredientes != "" && req.body.precio != "") {
            await novedadesModel.insertPizza(req.body);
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
        var obj = {
            nombre: req.body.nombre,
            imagen: req.body.imagen,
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