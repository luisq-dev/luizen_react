import { app } from './index';

const port = Number(process.env.PORT) || 8080;

//Se escucha en 0.0.0.0 para que el móvil pueda llegar a la API por la red local
app.listen(port, '0.0.0.0', () => {
    console.log(`API de Luizen escuchando en http://localhost:${port}`);
});
