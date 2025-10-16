import React, { useState } from 'react';
import { Card, Form, Button, Table, Row, Col } from 'react-bootstrap';

// Lógica de cálculo del Método de la Esquina Noroeste
const resolverEsquinaNoroeste = (ofertas, demandas, costos) => {
  const nOrigenes = ofertas.length;
  const nDestinos = demandas.length;
  const asignaciones = Array.from({ length: nOrigenes }, () => Array(nDestinos).fill(0));
  let costoTotal = 0;

  let ofertaRestante = [...ofertas];
  let demandaRestante = [...demandas];

  let i = 0; // Fila (origen)
  let j = 0; // Columna (destino)

  const pasos = [];

  while (i < nOrigenes && j < nDestinos) {
    const cantidad = Math.min(ofertaRestante[i], demandaRestante[j]);
    
    if (cantidad > 0) {
      asignaciones[i][j] = cantidad;
      // El costo se calcula solo para la visualización final
      costoTotal += cantidad * costos[i][j];

      pasos.push({
        origen: i,
        destino: j,
        cantidad: cantidad
      });
    }
    
    ofertaRestante[i] -= cantidad;
    demandaRestante[j] -= cantidad;
    
    // Mover a la siguiente celda
    if (ofertaRestante[i] === 0) {
      i++;
    }
    if (demandaRestante[j] === 0) {
      j++;
    }
  }

  return { asignaciones, costoTotal, pasos };
};

const MetodoEsquinaNoroeste = () => {
  const [nOrigenes, setNOrigenes] = useState(2);
  const [nDestinos, setNDestinos] = useState(2);
  const [ofertas, setOfertas] = useState(Array(2).fill(''));
  const [demandas, setDemandas] = useState(Array(2).fill(''));
  const [costos, setCostos] = useState(Array.from({ length: 2 }, () => Array(2).fill('')));
  const [resultados, setResultados] = useState(null);
  const [error, setError] = useState(null);

  const handleDimensionChange = (e) => {
    const { name, value } = e.target;
    const size = parseInt(value) > 0 ? parseInt(value) : 1;
    if (name === 'origenes') {
      setNOrigenes(size);
      setOfertas(Array(size).fill(''));
      setCostos(Array.from({ length: size }, () => Array(nDestinos).fill('')));
    } else {
      setNDestinos(size);
      setDemandas(Array(size).fill(''));
      setCostos(Array.from({ length: nOrigenes }, () => Array(size).fill('')));
    }
    setResultados(null);
  };

  const handleInputMatrixChange = (e, i, j, type) => {
    const value = e.target.value;
    if (type === 'costo') {
      const newCostos = costos.map((row, rIdx) =>
        rIdx === i ? row.map((cell, cIdx) => cIdx === j ? value : cell) : row
      );
      setCostos(newCostos);
    } else if (type === 'oferta') {
      const newOfertas = ofertas.map((val, idx) => idx === i ? value : val);
      setOfertas(newOfertas);
    } else if (type === 'demanda') {
      const newDemandas = demandas.map((val, idx) => idx === j ? value : val);
      setDemandas(newDemandas);
    }
    setResultados(null);
  };

  const handleSubmit = () => {
    setError(null);
    const ofertasNum = ofertas.map(Number);
    const demandasNum = demandas.map(Number);
    const costosNum = costos.map(row => row.map(Number));

    // Validar que todos los campos sean números
    if (ofertasNum.some(isNaN) || demandasNum.some(isNaN) || costosNum.some(row => row.some(isNaN))) {
      setError('Por favor, ingrese valores numéricos válidos en todos los campos.');
      return;
    }

    // Validar que la oferta total sea igual a la demanda total
    const totalOferta = ofertasNum.reduce((sum, val) => sum + val, 0);
    const totalDemanda = demandasNum.reduce((sum, val) => sum + val, 0);

    if (totalOferta !== totalDemanda) {
      setError('Error: La suma de la oferta debe ser igual a la suma de la demanda para este método.');
      return;
    }

    const resultado = resolverEsquinaNoroeste(ofertasNum, demandasNum, costosNum);
    setResultados(resultado);
  };

  return (
    <Card className="border-info shadow-sm">
      <Card.Header className="bg-info text-white h4">Método de la Esquina Noroeste</Card.Header>
      <Card.Body>
        <p>Este método encuentra una solución factible inicial para un problema de transporte. Las asignaciones se realizan secuencialmente desde la celda superior izquierda.</p>
        
        <Form className="mb-4">
          <Row className="mb-3">
            <Col>
              <Form.Label>Número de Orígenes</Form.Label>
              <Form.Control
                type="number"
                name="origenes"
                min="1"
                value={nOrigenes}
                onChange={handleDimensionChange}
              />
            </Col>
            <Col>
              <Form.Label>Número de Destinos</Form.Label>
              <Form.Control
                type="number"
                name="destinos"
                min="1"
                value={nDestinos}
                onChange={handleDimensionChange}
              />
            </Col>
          </Row>

          <h5 className="mt-4 mb-3">Ingresar Datos</h5>
          <Table bordered responsive>
            <thead>
              <tr>
                <th></th>
                {Array.from({ length: nDestinos }, (_, i) => <th key={`dest-head-${i}`}>Destino {i + 1}</th>)}
                <th>Oferta</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: nOrigenes }, (_, i) => (
                <tr key={`origen-row-${i}`}>
                  <th>Origen {i + 1}</th>
                  {Array.from({ length: nDestinos }, (_, j) => (
                    <td key={`costo-cell-${i}-${j}`}>
                      <Form.Control
                        type="number"
                        placeholder="Costo"
                        value={costos[i][j]}
                        onChange={(e) => handleInputMatrixChange(e, i, j, 'costo')}
                      />
                    </td>
                  ))}
                  <td>
                    <Form.Control
                      type="number"
                      placeholder="Oferta"
                      value={ofertas[i]}
                      onChange={(e) => handleInputMatrixChange(e, i, null, 'oferta')}
                    />
                  </td>
                </tr>
              ))}
              <tr>
                <th>Demanda</th>
                {Array.from({ length: nDestinos }, (_, j) => (
                  <td key={`demanda-cell-${j}`}>
                    <Form.Control
                      type="number"
                      placeholder="Demanda"
                      value={demandas[j]}
                      onChange={(e) => handleInputMatrixChange(e, null, j, 'demanda')}
                    />
                  </td>
                ))}
                <td></td>
              </tr>
            </tbody>
          </Table>
        </Form>

        <div className="d-flex justify-content-between mb-4">
          <Button variant="primary" onClick={handleSubmit}>Resolver</Button>
          <Button variant="danger" onClick={() => {
            setResultados(null);
            setNOrigenes(2);
            setNDestinos(2);
            setOfertas(Array(2).fill(''));
            setDemandas(Array(2).fill(''));
            setCostos(Array.from({ length: 2 }, () => Array(2).fill('')));
            setError(null);
          }}>Limpiar</Button>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {resultados && (
          <div className="mt-4">
            <h5>Solución Inicial</h5>
            <Table bordered className="text-center align-middle">
              <thead>
                <tr>
                  <th></th>
                  {Array.from({ length: nDestinos }, (_, i) => <th key={`sol-dest-${i}`}>Destino {i + 1}</th>)}
                </tr>
              </thead>
              <tbody>
                {resultados.asignaciones.map((row, i) => (
                  <tr key={`sol-origen-${i}`}>
                    <th>Origen {i + 1}</th>
                    {row.map((cantidad, j) => (
                      <td key={`sol-cell-${i}-${j}`}>
                        <div className="d-flex justify-content-center align-items-center flex-column">
                            {cantidad > 0 ? `${cantidad}` : '-'}
                            <small className="text-muted">Costo: {costos[i][j]}</small>
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Table>
            <h5 className="mt-4">Costo Total: **{resultados.costoTotal}**</h5>
            <p className="mt-4">
              **Nota:** Este método solo proporciona una solución factible inicial, el costo total es la suma de las asignaciones por sus costos correspondientes para fines de referencia.
            </p>
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default MetodoEsquinaNoroeste;