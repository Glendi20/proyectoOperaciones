import React from 'react';

// Importar los componentes que ya tenemos listos
import MetodoGrafico from './metodos/MetodoGrafico';
import MetodoSimplex from './metodos/MetodoSimplex';
import MetodoMinimoCosto from './metodos/MetodoMinimoCosto';
import MetodoEsquinaNoroeste from './metodos/MetodoEsquinaNoroeste';
import MetodoVogel from './metodos/MetodoVogel';
import MetodoVogelDesbalanceado from './metodos/MetodoVogelDesbalanceado'; // Importación del nuevo componente
import ModeloAsignacionOptimaInicial from './metodos/ModeloAsignacionOptimaInicial';
import ModeloAsignacionSinOptima from './metodos/ModeloAsignacionSinOptima';

// Importar los demás métodos (todavía comentados)
// import MetodoSimplexMaximizacion from './metodos/MetodoSimplexMaximizacion';



const MetodosIO = ({ metodoId }) => {
  switch (metodoId) {
    case 'grafico':
      return <MetodoGrafico />;
    case 'simplex':
      return <MetodoSimplex />;
    case 'minimo-corto':
      return <MetodoMinimoCosto />;
    case 'esquina-noreste':
      return <MetodoEsquinaNoroeste />;
    case 'aproximacion-vogel':
      return <MetodoVogel />;
    case 'aproximacion-vogel-desbalanceado': // Nuevo case para el componente desbalanceado
      return <MetodoVogelDesbalanceado />;
    // case 'simplex-max':
    //     return <MetodoSimplexMaximizacion />;
    case 'asignacion-optima-inicial':
      return <ModeloAsignacionOptimaInicial />;
    case 'asignacion-sin-optima':
      return <ModeloAsignacionSinOptima />;
    default:
      return (
        <p className="text-danger">
          Error: El método seleccionado no se encuentra disponible.
        </p>
      );
  }
};

export default MetodosIO;