import React, { useState } from 'react';
import { Card, Form, Button, Table, Row, Col } from 'react-bootstrap';

// Lógica de cálculo del Método de Aproximación de Vogel (VAM)
const resolverVogel = (ofertas, demandas, costos) => {
    const nOrigenes = ofertas.length;
    const nDestinos = demandas.length;
    const asignaciones = Array.from({ length: nOrigenes }, () => Array(nDestinos).fill(0));
    let costoTotal = 0;

    let ofertaRestante = [...ofertas];
    let demandaRestante = [...demandas];
    const costosCopia = costos.map(arr => [...arr]);

    while (ofertaRestante.some(o => o > 0) && demandaRestante.some(d => d > 0)) {
        
        const penalizacionesFila = Array(nOrigenes).fill(0);
        const penalizacionesCol = Array(nDestinos).fill(0);

        for (let i = 0; i < nOrigenes; i++) {
            if (ofertaRestante[i] > 0) {
                const costosFila = [];
                for (let j = 0; j < nDestinos; j++) {
                    if (demandaRestante[j] > 0) {
                        costosFila.push(costosCopia[i][j]);
                    }
                }
                costosFila.sort((a, b) => a - b);
                if (costosFila.length >= 2) {
                    penalizacionesFila[i] = costosFila[1] - costosFila[0];
                }
            }
        }

        for (let j = 0; j < nDestinos; j++) {
            if (demandaRestante[j] > 0) {
                const costosCol = [];
                for (let i = 0; i < nOrigenes; i++) {
                    if (ofertaRestante[i] > 0) {
                        costosCol.push(costosCopia[i][j]);
                    }
                }
                costosCol.sort((a, b) => a - b);
                if (costosCol.length >= 2) {
                    penalizacionesCol[j] = costosCol[1] - costosCol[0];
                }
            }
        }
        
        let maxPenalizacion = -1;
        let esFila = false;
        let indice = -1;

        for (let i = 0; i < nOrigenes; i++) {
            if (penalizacionesFila[i] > maxPenalizacion) {
                maxPenalizacion = penalizacionesFila[i];
                esFila = true;
                indice = i;
            }
        }

        for (let j = 0; j < nDestinos; j++) {
            if (penalizacionesCol[j] > maxPenalizacion) {
                maxPenalizacion = penalizacionesCol[j];
                esFila = false;
                indice = j;
            }
        }
        
        let minI = -1;
        let minJ = -1;

        if (maxPenalizacion === 0) {
            let minCostoTotal = Infinity;
            for (let i = 0; i < nOrigenes; i++) {
                for (let j = 0; j < nDestinos; j++) {
                    if (ofertaRestante[i] > 0 && demandaRestante[j] > 0 && costosCopia[i][j] < minCostoTotal) {
                        minCostoTotal = costosCopia[i][j];
                        minI = i;
                        minJ = j;
                    }
                }
            }
        } else if (esFila) {
            minI = indice;
            let minCostInPenalizedLine = Infinity;
            for (let j = 0; j < nDestinos; j++) {
                if (demandaRestante[j] > 0 && costosCopia[minI][j] < minCostInPenalizedLine) {
                    minCostInPenalizedLine = costosCopia[minI][j];
                    minJ = j;
                }
            }
        } else {
            minJ = indice;
            let minCostInPenalizedLine = Infinity;
            for (let i = 0; i < nOrigenes; i++) {
                if (ofertaRestante[i] > 0 && costosCopia[i][minJ] < minCostInPenalizedLine) {
                    minCostInPenalizedLine = costosCopia[i][minJ];
                    minI = i;
                }
            }
        }
        
        if (minI === -1 || minJ === -1) {
            break;
        }

        const cantidad = Math.min(ofertaRestante[minI], demandaRestante[minJ]);
        if (cantidad === 0) {
            break;
        }
        
        asignaciones[minI][minJ] = cantidad;
        costoTotal += cantidad * costos[minI][minJ];
        ofertaRestante[minI] -= cantidad;
        demandaRestante[minJ] -= cantidad;

        if (ofertaRestante[minI] === 0) {
            for (let j = 0; j < nDestinos; j++) {
                costosCopia[minI][j] = Infinity;
            }
        }
        if (demandaRestante[minJ] === 0) {
            for (let i = 0; i < nOrigenes; i++) {
                costosCopia[i][minJ] = Infinity;
            }
        }
    }
    return { asignaciones, costoTotal };
};

const MetodoVogel = () => {
    // Definimos el estado inicial para que al cargar, la matriz esté vacía y los campos tengan un tamaño por defecto.
    const [nOrigenes, setNOrigenes] = useState(3);
    const [nDestinos, setNDestinos] = useState(4);
    const [ofertas, setOfertas] = useState(Array(3).fill(''));
    const [demandas, setDemandas] = useState(Array(4).fill(''));
    const [costos, setCostos] = useState(Array.from({ length: 3 }, () => Array(4).fill('')));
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
        const costosNum = costos.map(row => row.map(c => Number(c)));

        if (ofertasNum.some(isNaN) || demandasNum.some(isNaN) || costosNum.some(row => row.some(isNaN))) {
            setError('Por favor, ingrese valores numéricos válidos en todos los campos.');
            return;
        }

        const totalOferta = ofertasNum.reduce((sum, val) => sum + val, 0);
        const totalDemanda = demandasNum.reduce((sum, val) => sum + val, 0);

        if (totalOferta !== totalDemanda) {
            setError('Error: La suma de la oferta debe ser igual a la suma de la demanda para este método.');
            return;
        }

        const resultado = resolverVogel(ofertasNum, demandasNum, costosNum);
        setResultados(resultado);
    };

    const handleLimpiar = () => {
        // Restablece todos los estados a sus valores iniciales
        setNOrigenes(3);
        setNDestinos(4);
        setOfertas(Array(3).fill(''));
        setDemandas(Array(4).fill(''));
        setCostos(Array.from({ length: 3 }, () => Array(4).fill('')));
        setResultados(null);
        setError(null);
    };
    
    return (
        <Card className="border-info shadow-sm">
            <Card.Header className="bg-info text-white h4">Método de Aproximación de Vogel (VAM)</Card.Header>
            <Card.Body>
                <p>Este método encuentra una solución factible inicial para un problema de transporte basándose en la penalización de costos para lograr un resultado más cercano al óptimo.</p>
                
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
                    <Button variant="danger" onClick={handleLimpiar}>Limpiar</Button>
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
                            **Nota:** La solución de Vogel generalmente es mejor que la de Mínimo Costo o Esquina Noroeste.
                        </p>
                    </div>
                )}
            </Card.Body>
        </Card>
    );
};

export default MetodoVogel;