import React, { useState, useRef, useEffect } from 'react';
import { Card, Form, Button, Row, Col, ListGroup, Table } from 'react-bootstrap';
import Chart from 'chart.js/auto';

// ====== LÓGICA DE PROGRAMACIÓN LINEAL (FUERA DEL COMPONENTE REACT) ======

// Calcula la intersección de dos restricciones
function interseccion(r1, r2) {
    const det = r1.a * r2.b - r2.a * r1.b;
    if (Math.abs(det) < 1e-6) {
        return null; // Líneas paralelas
    }
    const x = (r2.b * r1.c - r1.b * r2.c) / det;
    const y = (r1.a * r2.c - r2.a * r1.c) / det;
    return { x, y };
}

// Verifica si un punto cumple todas las restricciones
function esFactible(x, y, todasRestricciones) {
    if (x < -1e-6 || y < -1e-6) {
        return false;
    }
    for (const r of todasRestricciones) {
        const valorRestriccion = r.a * x + r.b * y;
        switch (r.signo) {
            case "<=":
                if (valorRestriccion > r.c + 1e-6) return false;
                break;
            case ">=":
                if (valorRestriccion < r.c - 1e-6) return false;
                break;
            case "=":
                if (Math.abs(valorRestriccion - r.c) > 1e-6) return false;
                break;
        }
    }
    return true;
}

// Calcula el punto óptimo
function puntoOptimo(restricciones, fo) {
    let optVal = fo.tipo === "Maximizar" ? Number.NEGATIVE_INFINITY : Number.POSITIVE_INFINITY;
    let optPunto = null;

    const todasRestricciones = [...restricciones];
    todasRestricciones.push({ a: 1, b: 0, c: 0, signo: ">=" }); // x >= 0
    todasRestricciones.push({ a: 0, b: 1, c: 0, signo: ">=" }); // y >= 0

    const vertices = [];

    // Añadir puntos de intersección con los ejes
    restricciones.forEach(r => {
        if (Math.abs(r.a) > 1e-6) { // Intersección con el eje X (y=0)
            const inter = { x: r.c / r.a, y: 0 };
            if (esFactible(inter.x, inter.y, todasRestricciones)) {
                vertices.push(inter);
            }
        }
        if (Math.abs(r.b) > 1e-6) { // Intersección con el eje Y (x=0)
            const inter = { x: 0, y: r.c / r.b };
            if (esFactible(inter.x, inter.y, todasRestricciones)) {
                vertices.push(inter);
            }
        }
    });

    // Busca vértices en la intersección de las restricciones
    for (let i = 0; i < todasRestricciones.length; i++) {
        for (let j = i + 1; j < todasRestricciones.length; j++) {
            const inter = interseccion(todasRestricciones[i], todasRestricciones[j]);
            if (inter && esFactible(inter.x, inter.y, todasRestricciones)) {
                vertices.push(inter);
            }
        }
    }
    
    // Evalúa cada vértice
    for (const punto of vertices) {
        const valor = fo.coefX * punto.x + fo.coefY * punto.y;
        if (optPunto === null || (fo.tipo === "Maximizar" && valor > optVal) || (fo.tipo === "Minimizar" && valor < optVal)) {
            optVal = valor;
            optPunto = punto;
        }
    }
    return optPunto;
}

// ====== COMPONENTE DE REACT ======

const MetodoGrafico = () => {
    const [restricciones, setRestricciones] = useState([]);
    const [nuevaRestriccion, setNuevaRestriccion] = useState({ a: '', b: '', c: '', signo: '>=' });
    const [funcionObjetivo, setFuncionObjetivo] = useState({ coefX: '', coefY: '', tipo: 'Maximizar' });
    const [resultado, setResultado] = useState(null);

    const chartRef = useRef(null);
    const myChart = useRef(null);

    const handleRestriccionChange = (e) => {
        const { name, value } = e.target;
        setNuevaRestriccion(prevState => ({ ...prevState, [name]: value }));
    };

    const handleFOChange = (e) => {
        const { name, value } = e.target;
        setFuncionObjetivo(prevState => ({ ...prevState, [name]: value }));
    };

    const agregarRestriccion = () => {
        const { a, b, c, signo } = nuevaRestriccion;
        if (!isNaN(parseFloat(a)) && !isNaN(parseFloat(b)) && !isNaN(parseFloat(c))) {
            const nueva = {
                id: new Date().getTime(),
                a: parseFloat(a),
                b: parseFloat(b),
                c: parseFloat(c),
                signo
            };
            setRestricciones([...restricciones, nueva]);
            setNuevaRestriccion({ a: '', b: '', c: '', signo: '>=' });
        } else {
            alert('Por favor, ingrese valores numéricos válidos para la restricción.');
        }
    };

    const limpiarCampos = () => {
        setRestricciones([]);
        setFuncionObjetivo({ coefX: '', coefY: '', tipo: 'Maximizar' });
        setResultado(null);
        if (myChart.current) {
            myChart.current.destroy();
        }
    };

    const graficar = () => {
        try {
            if (myChart.current) {
                myChart.current.destroy();
            }

            const fo = {
                coefX: parseFloat(funcionObjetivo.coefX),
                coefY: parseFloat(funcionObjetivo.coefY),
                tipo: funcionObjetivo.tipo
            };

            const optPoint = puntoOptimo(restricciones, fo);
            let maxVal = 0;
            const dataSets = [];

            restricciones.forEach((r, index) => {
                const points = [];
                // CORRECCIÓN: Se reemplazaron las comillas simples por backticks
                const color = `hsl(${index * 60}, 70%, 50%)`;

                if (Math.abs(r.b) < 1e-6) {
                    const x = r.c / r.a;
                    points.push({ x: x, y: 0 }, { x: x, y: 200 });
                    maxVal = Math.max(maxVal, x);
                } else if (Math.abs(r.a) < 1e-6) {
                    const y = r.c / r.b;
                    points.push({ x: 0, y: y }, { x: 200, y: y });
                    maxVal = Math.max(maxVal, y);
                } else {
                    const y_intercept = r.c / r.b;
                    const x_intercept = r.c / r.a;
                    points.push({ x: 0, y: y_intercept }, { x: x_intercept, y: 0 });
                    maxVal = Math.max(maxVal, x_intercept, y_intercept);
                }

                dataSets.push({
                    label: `Restricción ${index + 1}: ${r.a}x + ${r.b}y ${r.signo} ${r.c}`,
                    data: points,
                    borderColor: color,
                    backgroundColor: 'rgba(0,0,0,0)',
                    fill: false,
                    tension: 0,
                    showLine: true
                });
            });

            if (optPoint) {
                maxVal = Math.max(maxVal, optPoint.x, optPoint.y);
                dataSets.push({
                    label: `Punto Óptimo (${optPoint.x.toFixed(2)}, ${optPoint.y.toFixed(2)})`,
                    data: [{ x: optPoint.x, y: optPoint.y }],
                    pointBackgroundColor: 'magenta',
                    pointBorderColor: 'magenta',
                    pointRadius: 8,
                    pointStyle: 'star',
                    type: 'scatter'
                });
                const optVal = fo.coefX * optPoint.x + fo.coefY * optPoint.y;
                setResultado({ punto: optPoint, valor: optVal });
            } else {
                setResultado(null);
                alert('No se encontró un punto óptimo factible. Revisa las restricciones.');
            }

            const ctx = chartRef.current.getContext('2d');
            myChart.current = new Chart(ctx, {
                type: 'scatter',
                data: { datasets: dataSets },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            type: 'linear',
                            position: 'bottom',
                            title: { display: true, text: 'Eje X' },
                            min: 0,
                            max: maxVal > 0 ? maxVal * 1.2 : 100,
                        },
                        y: {
                            title: { display: true, text: 'Eje Y' },
                            min: 0,
                            max: maxVal > 0 ? maxVal * 1.2 : 100,
                        }
                    },
                    plugins: {
                        tooltip: {
                            callbacks: {
                                label: (context) => {
                                    return context.dataset.label;
                                }
                            }
                        }
                    }
                }
            });
        } catch (error) {
            console.error("Error al graficar:", error);
            alert('Hubo un error al graficar. Revisa los valores ingresados. (Error: ' + error.message + ')');
        }
    };

    return (
        <Card className="border-info shadow-sm">
            <Card.Header className="bg-info text-white h4">Método Gráfico</Card.Header>
            <Card.Body>
                <p>Implementación de la **lógica para la resolución de problemas de Programación Lineal con 2 variables**.</p>
                
                {/* Sección de la Función Objetivo */}
                <Form className="mb-4">
                    <Form.Label>Función Objetivo (Z = ax + by)</Form.Label>
                    <Row className="mb-3">
                        <Col>
                            <Form.Control type="number" placeholder="Coef. X" name="coefX" value={funcionObjetivo.coefX} onChange={handleFOChange} />
                        </Col>
                        <Col>
                            <Form.Control type="number" placeholder="Coef. Y" name="coefY" value={funcionObjetivo.coefY} onChange={handleFOChange} />
                        </Col>
                        <Col>
                            <Form.Select name="tipo" value={funcionObjetivo.tipo} onChange={handleFOChange}>
                                <option value="Maximizar">Maximizar</option>
                                <option value="Minimizar">Minimizar</option>
                            </Form.Select>
                        </Col>
                    </Row>
                </Form>

                {/* Sección de Restricciones */}
                <Form className="mb-4">
                    <Form.Label>Restricciones (ax + by ≤ c)</Form.Label>
                    <Row className="mb-3">
                        <Col><Form.Control type="number" placeholder="Coef. X" name="a" value={nuevaRestriccion.a} onChange={handleRestriccionChange} /></Col>
                        <Col><Form.Control type="number" placeholder="Coef. Y" name="b" value={nuevaRestriccion.b} onChange={handleRestriccionChange} /></Col>
                        <Col sm={3}>
                            <Form.Select name="signo" value={nuevaRestriccion.signo} onChange={handleRestriccionChange}>
                                <option>&lt;=</option>
                                <option>&gt;=</option>
                            </Form.Select>
                        </Col>
                        <Col><Form.Control type="number" placeholder="Valor C" name="c" value={nuevaRestriccion.c} onChange={handleRestriccionChange} /></Col>
                        <Col className="d-grid"><Button variant="secondary" onClick={agregarRestriccion}>Agregar</Button></Col>
                    </Row>
                </Form>

                {/* Lista de Restricciones Agregadas */}
                {restricciones.length > 0 && (
                    <ListGroup className="mb-4">
                        {restricciones.map((r, index) => (
                            <ListGroup.Item key={index}>
                                {r.a}x + {r.b}y {r.signo} {r.c}
                            </ListGroup.Item>
                        ))}
                    </ListGroup>
                )}

                {/* Botones de acción */}
                <div className="d-flex justify-content-between mb-4">
                    <Button variant="primary" onClick={graficar} className="me-2">Graficar y Calcular</Button>
                    <Button variant="danger" onClick={limpiarCampos}>Limpiar Todo</Button>
                </div>

                {/* Sección de Gráfico */}
                <div className="chart-container" style={{ position: 'relative', height: '400px', width: '100%' }}>
                    <canvas ref={chartRef}></canvas>
                </div>

                {/* Sección de Resultados */}
                {resultado && (
                    <div className="mt-4">
                        <h5>Resultado:</h5>
                        <Table bordered>
                            <tbody>
                                <tr>
                                    <td>**Punto Óptimo**</td>
                                    <td>({resultado.punto.x.toFixed(2)}, {resultado.punto.y.toFixed(2)})</td>
                                </tr>
                                <tr>
                                    <td>**Valor Óptimo Z**</td>
                                    <td>{resultado.valor.toFixed(2)}</td>
                                </tr>
                            </tbody>
                        </Table>
                    </div>
                )}
            </Card.Body>
        </Card>
    );
};

export default MetodoGrafico;