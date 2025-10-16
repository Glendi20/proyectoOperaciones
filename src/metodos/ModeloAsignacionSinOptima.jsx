import React, { useState } from 'react';
import { Card, Form, Button, Table, Row, Col } from 'react-bootstrap';

// Lógica del método de asignación por inspección visual
const resolverAsignacion = (costos) => {
    let costosCopia = costos.map(arr => [...arr]);
    const nFilas = costosCopia.length;
    const nCols = costosCopia[0].length;
    
    let asignaciones = Array.from({ length: nFilas }, () => Array(nCols).fill(0));
    let costoTotal = 0;
    
    let filasAsignadas = new Set();
    let colsAsignadas = new Set();
    
    while (filasAsignadas.size < nFilas && colsAsignadas.size < nCols) {
        let minVal = Infinity;
        let mejorFila = -1;
        let mejorCol = -1;
        
        for (let i = 0; i < nFilas; i++) {
            if (filasAsignadas.has(i)) continue;
            for (let j = 0; j < nCols; j++) {
                if (colsAsignadas.has(j)) continue;
                if (costosCopia[i][j] < minVal) {
                    minVal = costosCopia[i][j];
                    mejorFila = i;
                    mejorCol = j;
                }
            }
        }
        
        if (mejorFila !== -1 && mejorCol !== -1) {
            asignaciones[mejorFila][mejorCol] = 1;
            costoTotal += costosCopia[mejorFila][mejorCol];
            filasAsignadas.add(mejorFila);
            colsAsignadas.add(mejorCol);
            
            // "Eliminar" la fila y la columna para la siguiente iteración
            for (let j = 0; j < nCols; j++) costosCopia[mejorFila][j] = Infinity;
            for (let i = 0; i < nFilas; i++) costosCopia[i][mejorCol] = Infinity;
        } else {
            break;
        }
    }
    
    return { asignaciones, costoTotal };
};

const ModeloAsignacionSinOptimaInicial = () => {
    const [nOrigenes, setNOrigenes] = useState(3);
    const [nDestinos, setNDestinos] = useState(4);
    const [costos, setCostos] = useState(Array.from({ length: 3 }, () => Array(4).fill('')));
    const [resultados, setResultados] = useState(null);
    const [error, setError] = useState(null);

    const handleDimensionChange = (e) => {
        const { name, value } = e.target;
        const size = parseInt(value) > 0 ? parseInt(value) : 1;
        if (name === 'origenes') {
            setNOrigenes(size);
            setCostos(Array.from({ length: size }, () => Array(nDestinos).fill('')));
        } else {
            setNDestinos(size);
            setCostos(Array.from({ length: nOrigenes }, () => Array(size).fill('')));
        }
        setResultados(null);
        setError(null);
    };

    const handleCostosChange = (e, i, j) => {
        const value = e.target.value;
        const newCostos = costos.map((row, rIdx) =>
            rIdx === i ? row.map((cell, cIdx) => cIdx === j ? value : cell) : row
        );
        setCostos(newCostos);
        setResultados(null);
        setError(null);
    };

    const handleResolver = () => {
        setError(null);
        const costosNum = costos.map(row => row.map(Number));
        if (costosNum.some(row => row.some(isNaN))) {
            setError('Por favor, ingrese valores numéricos válidos en la matriz de costos.');
            return;
        }

        const resultado = resolverAsignacion(costosNum);
        setResultados(resultado);
    };

    const handleLimpiar = () => {
        setNOrigenes(3);
        setNDestinos(4);
        setCostos(Array.from({ length: 3 }, () => Array(4).fill('')));
        setResultados(null);
        setError(null);
    };

    return (
        <Card className="border-danger shadow-sm">
            <Card.Header className="bg-danger text-white h4">Modelo de Asignación por Inspección Visual</Card.Header>
            <Card.Body>
                <p>Este método encuentra la asignación inicial de tareas a personas, buscando el costo más bajo y realizando la asignación de forma secuencial. La matriz de costos puede ser de cualquier tamaño.</p>

                <Form className="mb-4">
                    <Row className="mb-3">
                        <Col>
                            <Form.Label>Número de Personas</Form.Label>
                            <Form.Control
                                type="number"
                                name="origenes"
                                min="1"
                                value={nOrigenes}
                                onChange={handleDimensionChange}
                            />
                        </Col>
                        <Col>
                            <Form.Label>Número de Tareas</Form.Label>
                            <Form.Control
                                type="number"
                                name="destinos"
                                min="1"
                                value={nDestinos}
                                onChange={handleDimensionChange}
                            />
                        </Col>
                    </Row>
                </Form>

                <h5 className="mb-3">Matriz de Costos</h5>
                <Table bordered responsive>
                    <thead>
                        <tr>
                            <th></th>
                            {Array.from({ length: nDestinos }, (_, i) => <th key={`col-head-${i}`}>Tarea {i + 1}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {Array.from({ length: nOrigenes }, (_, i) => (
                            <tr key={`row-${i}`}>
                                <th>Persona {i + 1}</th>
                                {Array.from({ length: nDestinos }, (_, j) => (
                                    <td key={`cost-cell-${i}-${j}`}>
                                        <Form.Control
                                            type="number"
                                            placeholder="Costo"
                                            value={costos[i][j]}
                                            onChange={(e) => handleCostosChange(e, i, j)}
                                        />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </Table>

                <div className="d-flex justify-content-between mb-4">
                    <Button variant="danger" onClick={handleResolver}>Resolver</Button>
                    <Button variant="secondary" onClick={handleLimpiar}>Limpiar</Button>
                </div>

                {error && <div className="alert alert-danger">{error}</div>}
                
                {resultados && (
                    <div className="mt-4">
                        <h5>Asignaciones</h5>
                        <Table bordered className="text-center align-middle">
                            <thead>
                                <tr>
                                    <th></th>
                                    {Array.from({ length: nDestinos }, (_, i) => <th key={`sol-col-head-${i}`}>Tarea {i + 1}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {resultados.asignaciones.map((row, i) => (
                                    <tr key={`sol-row-${i}`}>
                                        <th>Persona {i + 1}</th>
                                        {row.map((valor, j) => (
                                            <td key={`sol-cell-${i}-${j}`}>
                                                {valor === 1 ? (
                                                    <span className="text-success font-weight-bold">✓</span>
                                                ) : (
                                                    <span className="text-muted">-</span>
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                        <h5 className="mt-4">Costo Total Mínimo: **{resultados.costoTotal.toFixed(2)}**</h5>
                    </div>
                )}
            </Card.Body>
        </Card>
    );
};

export default ModeloAsignacionSinOptimaInicial;