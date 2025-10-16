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

        if (maxPenalizacion <= 0) {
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

const MetodoVogelDesbalanceado = () => {
    const estadoInicial = {
        nOrigenes: 3,
        nDestinos: 4,
        ofertas: Array(3).fill(''),
        demandas: Array(4).fill(''),
        costos: Array.from({ length: 3 }, () => Array(4).fill(''))
    };

    const [nOrigenes, setNOrigenes] = useState(estadoInicial.nOrigenes);
    const [nDestinos, setNDestinos] = useState(estadoInicial.nDestinos);
    const [ofertas, setOfertas] = useState(estadoInicial.ofertas);
    const [demandas, setDemandas] = useState(estadoInicial.demandas);
    const [costos, setCostos] = useState(estadoInicial.costos);
    const [resultados, setResultados] = useState(null);
    const [error, setError] = useState(null);
    const [isBalanced, setIsBalanced] = useState(false);
    const [balancedData, setBalancedData] = useState(null);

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
        setIsBalanced(false);
        setBalancedData(null);
        setError(null);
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
        setIsBalanced(false);
        setBalancedData(null);
        setError(null);
    };

    const handleBalancear = () => {
        setError(null);
        const ofertasNum = ofertas.map(Number);
        const demandasNum = demandas.map(Number);
        const costosNum = costos.map(row => row.map(Number));
        
        if (ofertasNum.some(isNaN) || demandasNum.some(isNaN) || costosNum.some(row => row.some(isNaN))) {
            setError('Por favor, ingrese valores numéricos válidos en todos los campos.');
            return;
        }

        const totalOferta = ofertasNum.reduce((sum, val) => sum + val, 0);
        const totalDemanda = demandasNum.reduce((sum, val) => sum + val, 0);

        if (totalOferta === totalDemanda) {
            setIsBalanced(true);
            setBalancedData({ ofertas: ofertasNum, demandas: demandasNum, costos: costosNum });
            return;
        }

        let ofertasBalanceadas = [...ofertasNum];
        let demandasBalanceadas = [...demandasNum];
        let costosBalanceados = costosNum.map(arr => [...arr]);

        const diferencia = totalOferta - totalDemanda;
        if (diferencia > 0) {
            costosBalanceados.forEach(row => row.push(0));
            demandasBalanceadas.push(diferencia);
        } else {
            costosBalanceados.push(Array(costosNum[0].length).fill(0));
            ofertasBalanceadas.push(-diferencia);
        }

        setIsBalanced(true);
        setBalancedData({ ofertas: ofertasBalanceadas, demandas: demandasBalanceadas, costos: costosBalanceados });
    };

    const handleResolver = () => {
        if (!balancedData) {
            setError('Primero debe balancear el problema.');
            return;
        }
        
        const resultado = resolverVogel(balancedData.ofertas, balancedData.demandas, balancedData.costos);
        setResultados(resultado);
    };

    const handleLimpiar = () => {
        setNOrigenes(estadoInicial.nOrigenes);
        setNDestinos(estadoInicial.nDestinos);
        setOfertas(estadoInicial.ofertas);
        setDemandas(estadoInicial.demandas);
        setCostos(estadoInicial.costos);
        setResultados(null);
        setIsBalanced(false);
        setBalancedData(null);
        setError(null);
    };

    const renderTable = (ofertasArr, demandasArr, costosArr) => {
        const esBalanceado = ofertasArr.reduce((sum, val) => sum + val, 0) === demandasArr.reduce((sum, val) => sum + val, 0);
        const nOrigenesArr = ofertasArr.length;
        const nDestinosArr = demandasArr.length;
        const totalOferta = ofertasArr.reduce((sum, val) => sum + val, 0);
        const totalDemanda = demandasArr.reduce((sum, val) => sum + val, 0);

        return (
            <Table bordered responsive className="mt-3">
                <thead>
                    <tr>
                        <th></th>
                        {Array.from({ length: nDestinosArr }, (_, i) => {
                            const isFicticio = !isBalanced && totalOferta > totalDemanda && i === nDestinosArr - 1;
                            return <th key={`dest-head-${i}`}>{isFicticio ? 'Destino Z' : `Destino ${i + 1}`}</th>;
                        })}
                        <th>Oferta</th>
                    </tr>
                </thead>
                <tbody>
                    {Array.from({ length: nOrigenesArr }, (_, i) => (
                        <tr key={`origen-row-${i}`}>
                            {(() => {
                                const isFicticio = !isBalanced && totalDemanda > totalOferta && i === nOrigenesArr - 1;
                                return <th>{isFicticio ? 'Origen Z' : `Origen ${i + 1}`}</th>;
                            })()}
                            {Array.from({ length: nDestinosArr }, (_, j) => (
                                <td key={`costo-cell-${i}-${j}`}>{costosArr[i][j]}</td>
                            ))}
                            <td>{ofertasArr[i]}</td>
                        </tr>
                    ))}
                    <tr>
                        <th>Demanda</th>
                        {Array.from({ length: nDestinosArr }, (_, j) => (
                            <td key={`demanda-cell-${j}`}>{demandasArr[j]}</td>
                        ))}
                        <td>**{totalOferta}**</td>
                    </tr>
                </tbody>
            </Table>
        );
    };

    return (
        <Card className="border-info shadow-sm">
            <Card.Header className="bg-info text-white h4">Método de Aproximación de Vogel (VAM) - Desbalanceado</Card.Header>
            <Card.Body>
                <p>Este método encuentra una solución para problemas de transporte que pueden no estar balanceados. Primero se balancea el problema y luego se encuentra la solución inicial.</p>
                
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
                </Form>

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
                
                <div className="d-flex justify-content-between mb-4">
                    <Button variant="info" onClick={handleBalancear}>Balancear</Button>
                    <Button variant="primary" onClick={handleResolver} disabled={!isBalanced}>Resolver</Button>
                    <Button variant="danger" onClick={handleLimpiar}>Limpiar</Button>
                </div>

                {error && <div className="alert alert-danger">{error}</div>}

                {isBalanced && (
                    <div className="mt-4">
                        <h5 className="mt-4">Problema Balanceado</h5>
                        {renderTable(balancedData.ofertas, balancedData.demandas, balancedData.costos)}
                    </div>
                )}
                
                {resultados && (
                    <div className="mt-4">
                        <h5>Solución Inicial</h5>
                        <Table bordered className="text-center align-middle">
                            <thead>
                                <tr>
                                    <th></th>
                                    {Array.from({ length: balancedData.demandas.length }, (_, i) => {
                                        const isFicticio = balancedData.ofertas.length > balancedData.demandas.length && i === balancedData.demandas.length - 1;
                                        return <th key={`sol-dest-${i}`}>{isFicticio ? 'Destino Z' : `Destino ${i + 1}`}</th>;
                                    })}
                                </tr>
                            </thead>
                            <tbody>
                                {resultados.asignaciones.map((row, i) => (
                                    <tr key={`sol-origen-${i}`}>
                                        {(() => {
                                            const isFicticio = balancedData.demandas.length > balancedData.ofertas.length && i === balancedData.ofertas.length - 1;
                                            return <th>{isFicticio ? 'Origen Z' : `Origen ${i + 1}`}</th>;
                                        })()}
                                        {row.map((cantidad, j) => (
                                            <td key={`sol-cell-${i}-${j}`}>
                                                <div className="d-flex justify-content-center align-items-center flex-column">
                                                    {cantidad > 0 ? `${cantidad}` : '-'}
                                                    <small className="text-muted">Costo: {balancedData.costos[i][j]}</small>
                                                </div>
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                        <h5 className="mt-4">Costo Total: **{resultados.costoTotal}**</h5>
                    </div>
                )}
            </Card.Body>
        </Card>
    );
};

export default MetodoVogelDesbalanceado;