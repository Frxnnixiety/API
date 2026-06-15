const express = require('express');
const pool = require('./db');

const app = express();

app.use(express.json());


// Ruta hola mundo
app.get('/hola-mundo', (req, res) => {
    res.send('Hola API DE Frxn!');
});


// Obtener productos
app.get('/productos', async (req, res) => {

    try {

        const resultado = await pool.query(
            'SELECT * FROM productos'
        );

        res.json(resultado.rows);

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }

});


// Crear producto
app.post('/productos', async (req, res) => {

    try {

        const { nombre, precio } = req.body;

        const nuevoProducto = await pool.query(
            'INSERT INTO productos (nombre, precio) VALUES ($1, $2) RETURNING *',
            [nombre, precio]
        );

        res.status(201).json(
            nuevoProducto.rows[0]
        );

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }

});


// Eliminar producto
app.delete('/productos/:id', async (req, res) => {

    try {

        const { id } = req.params;

        await pool.query(
            'DELETE FROM productos WHERE id = $1',
            [id]
        );

        res.json({
            mensaje: 'Producto eliminado'
        });

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }

});


// Actualizar completo
app.put('/productos/:id', async (req, res) => {

    try {

        const { id } = req.params;
        const { nombre, precio } = req.body;

        const resultado = await pool.query(
            'UPDATE productos SET nombre = $1, precio = $2 WHERE id = $3 RETURNING *',
            [nombre, precio, id]
        );

        if (resultado.rows.length === 0) {

            return res.status(404).json({
                error: 'Producto no encontrado'
            });

        }

        res.json(resultado.rows[0]);

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }

});


// Actualización parcial
app.patch('/productos/:id', async (req, res) => {

    try {

        const { id } = req.params;
        const campos = req.body;

        const llaves = Object.keys(campos);
        const valores = Object.values(campos);

        const setQuery = llaves
            .map((llave, index) =>
                `${llave} = $${index + 1}`
            )
            .join(', ');

        const query =
            `UPDATE productos SET ${setQuery} WHERE id = $${llaves.length + 1} RETURNING *`;

        const resultado = await pool.query(
            query,
            [...valores, id]
        );

        res.json(resultado.rows[0]);

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }

});


const PORT = 3000;

app.listen(PORT, () => {

    console.log(
        `Servidor en http://localhost:${PORT}`
    );

});
