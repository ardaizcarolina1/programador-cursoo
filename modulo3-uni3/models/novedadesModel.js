var pool = require('./bd');

async function getNovedades() {
    var query = 'select * from pizzas';
    var rows = await pool.query(query);
    return rows;
}

async function getPizzas() {
    var query = 'select * from pizzas';
    var rows = await pool.query(query);
    return rows;
}

async function deleteNovedadById(id) {
    var query = 'delete from pizzas where id = ?';
    var rows = await pool.query(query, [id]);
    return rows;
}

async function insertPizza(obj) {
    try {
        var query = 'insert into pizzas set ?';
        var rows = await pool.query(query, [obj]);
        return rows;
    } catch (error) {
        console.log(error);
        throw error;
    }
}

async function buscarPizzas(q) {
    var query = 'select * from pizzas where nombre like ? or ingredientes like ?';
    var rows = await pool.query(query, ['%' + q + '%', '%' + q + '%']);
    return rows;
}

async function getPizzaById(id) {
    var query = 'select * from pizzas where id = ?';
    var rows = await pool.query(query, [id]);
    return rows[0];
}

async function updatePizzaById(obj, id) {
    try {
        var query = 'update pizzas set ? where id = ?';
        var rows = await pool.query(query, [obj, id]);
        return rows;
    } catch (error) {
        console.log(error);
        throw error;
    }
}

module.exports = { getNovedades, getPizzas, deleteNovedadById, insertPizza, buscarPizzas, getPizzaById, updatePizzaById }