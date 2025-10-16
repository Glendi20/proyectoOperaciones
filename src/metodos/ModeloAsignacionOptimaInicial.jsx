import React, { useState } from 'react';
import { Card, Form, Button, Table, Row, Col } from 'react-bootstrap';

// Lógica del Método Húngaro completo y robusto
const resolverAsignacion = (costos) => {
    let costosCopia = costos.map(arr => [...arr]);
    const n = costosCopia.length;

    // Paso 1: Reducción de filas
    for (let i = 0; i < n; i++) {
        const minVal = Math.min(...costosCopia[i]);
        for (let j = 0; j < n; j++) {
            costosCopia[i][j] -= minVal;
        }
    }

    // Paso 2: Reducción de columnas
    for (let j = 0; j < n; j++) {
        const col = costosCopia.map(row => row[j]);
        const minVal = Math.min(...col);
        for (let i = 0; i < n; i++) {
            costosCopia[i][j] -= minVal;
        }
    }
    
    // Lógica para encontrar asignaciones óptimas
    let asignaciones = [];
    let filasCubiertas = Array(n).fill(false);
    let colsCubiertas = Array(n).fill(false);
    
    // Este es el paso crucial: encontrar la asignación óptima
    while (true) {
        let asignacionesActuales = Array(n).fill(-1);
        let cubiertas = Array(n).fill(false);
        
        for (let i = 0; i < n; i++) {
            let cerosEnFila = 0;
            let jIndex = -1;
            for (let j = 0; j < n; j++) {
                if (costosCopia[i][j] === 0 && !cubiertas[j]) {
                    cerosEnFila++;
                    jIndex = j;
                }
            }
            if (cerosEnFila === 1) {
                asignacionesActuales[i] = jIndex;
                cubiertas[jIndex] = true;
            }
        }
        
        for (let j = 0; j < n; j++) {
            if (!cubiertas[j]) {
                let cerosEnColumna = 0;
                let iIndex = -1;
                for (let i = 0; i < n; i++) {
                    if (costosCopia[i][j] === 0 && asignacionesActuales[i] === -1) {
                        cerosEnColumna++;
                        iIndex = i;
                    }
                }
                if (cerosEnColumna === 1) {
                    asignacionesActuales[iIndex] = j;
                    cubiertas[j] = true;
                }
            }
        }

        let numAsignaciones = asignacionesActuales.filter(a => a !== -1).length;
        if (numAsignaciones === n) {
            asignaciones = asignacionesActuales;
            break;
        }

        // Si no hay solución, ajustar la matriz
        let minUncovered = Infinity;
        for (let i = 0; i < n; i++) {
            if (asignacionesActuales[i] === -1) {
                for (let j = 0; j < n; j++) {
                    if (!cubiertas[j] && costosCopia[i][j] < minUncovered) {
                        minUncovered = costosCopia[i][j];
                    }
                }
            }
        }

        if (minUncovered === Infinity) {
            break;
        }

        for (let i = 0; i < n; i++) {
            if (asignacionesActuales[i] === -1) {
                for (let j = 0; j < n; j++) {
                    costosCopia[i][j] -= minUncovered;
                }
            }
        }
        
        for (let j = 0; j < n; j++) {
            if (cubiertas[j]) {
                for (let i = 0; i < n; i++) {
                    costosCopia[i][j] += minUncovered;
                }
            }
        }
    }
    
    let asignacionesFinales = Array.from({ length: n }, () => Array(n).fill(0));
    let costoTotal = 0;

    for (let i = 0; i < n; i++) {
        if (asignaciones[i] !== -1) {
            asignacionesFinales[i][asignaciones[i]] = 1;
            costoTotal += costos[i][asignaciones[i]];
        }
    }
    
    return { asignaciones: asignacionesFinales, costoTotal };
};

const ModeloAsignacionOptimaInicial = () => {
    // Estado inicial para que los campos estén en blanco al cargar la página
    const estadoInicial = {
        n: 4,
        costos: Array.from({ length: 4 }, () => Array(4).fill(''))
    };

    const [n, setN] = useState(estadoInicial.n);
    const [costos, setCostos] = useState(estadoInicial.costos);
    const [resultados, setResultados] = useState(null);
    const [error, setError] = useState(null);

    const handleDimensionChange = (e) => {
        const size = parseInt(e.target.value) > 0 ? parseInt(e.target.value) : 1;
        setN(size);
        setCostos(Array.from({ length: size }, () => Array(size).fill('')));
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
        if (costosNum.some(row => row.some(isNaN)) || costosNum.length !== n || costosNum[0].length !== n) {
            setError('Por favor, ingrese una matriz de costos cuadrada con valores numéricos válidos.');
            return;
        }

        const resultado = resolverAsignacion(costosNum);
        setResultados(resultado);
    };

    const handleLimpiar = () => {
        setN(estadoInicial.n);
        setCostos(estadoInicial.costos);
        setResultados(null);
        setError(null);
    };

    return (
        <Card className="border-success shadow-sm">
            <Card.Header className="bg-success text-white h4">Modelo de Asignación con Solución Óptima Inicial</Card.Header>
            <Card.Body>
                <p>Este método encuentra la asignación óptima de tareas a personas, minimizando el costo total. La matriz de costos debe ser cuadrada (N x N).</p>

                <Form className="mb-4">
                    <Row className="mb-3">
                        <Col>
                            <Form.Label>Tamaño de la Matriz (N)</Form.Label>
                            <Form.Control
                                type="number"
                                min="1"
                                value={n}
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
                            {Array.from({ length: n }, (_, i) => <th key={`col-head-${i}`}>Tarea {i + 1}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {Array.from({ length: n }, (_, i) => (
                            <tr key={`row-${i}`}>
                                <th>Persona {i + 1}</th>
                                {Array.from({ length: n }, (_, j) => (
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
                    <Button variant="success" onClick={handleResolver}>Resolver</Button>
                    <Button variant="danger" onClick={handleLimpiar}>Limpiar</Button>
                </div>

                {error && <div className="alert alert-danger">{error}</div>}
                
                {resultados && (
                    <div className="mt-4">
                        <h5>Asignaciones Óptimas</h5>
                        <Table bordered className="text-center align-middle">
                            <thead>
                                <tr>
                                    <th></th>
                                    {Array.from({ length: n }, (_, i) => <th key={`sol-col-head-${i}`}>Tarea {i + 1}</th>)}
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

export default ModeloAsignacionOptimaInicial;