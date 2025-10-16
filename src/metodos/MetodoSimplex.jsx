import React, { useState, useRef } from 'react';
import { Card, Form, Button, Row, Col, ListGroup, Table, InputGroup } from 'react-bootstrap';

// ====== LÓGICA DEL ALGORITMO SIMPLEX (FUERA DEL COMPONENTE REACT) ======

// Convierte una cadena de texto a un objeto de problema
function parseInput(inputString, type) {
    const parts = inputString.split(/([+\-=<>])/).map(p => p.trim()).filter(p => p !== '');
    const obj = {};
    obj.vars = {};
    obj.rhs = 0;
    obj.type = type;

    let sign = 1;
    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (part === '+') {
            sign = 1;
        } else if (part === '-') {
            sign = -1;
        } else if (part === '=' || part === '<=' || part === '>=') {
            obj.signo = part;
            obj.rhs = parseFloat(parts[i + 1]);
            break;
        } else {
            const match = part.match(/(\d*\.?\d*)\s*([A-Za-z]\d*)/);
            if (match) {
                const coef = match[1] === '' ? 1 : parseFloat(match[1]);
                const varName = match[2];
                obj.vars[varName] = sign * coef;
            }
        }
    }
    return obj;
}

// Construye el tableau inicial
function construirTableau(fo, restricciones) {
    const varNames = new Set();
    for (const v in fo.vars) varNames.add(v);
    restricciones.forEach(r => {
        for (const v in r.vars) varNames.add(v);
    });

    const vars = Array.from(varNames).sort();
    const numVars = vars.length;
    const numSlack = restricciones.filter(r => r.signo === '<=').length;
    const numSurplus = restricciones.filter(r => r.signo === '>=').length;

    const tableau = [];
    const headers = ['Variable Basica', ...vars];
    const baseVars = [];
    let sCount = 1;

    // Fila de la función objetivo
    const foRow = [
        'Z',
        ...vars.map(v => -(fo.vars[v] || 0)),
        ...Array(numSlack + numSurplus).fill(0),
        1,
        fo.rhs
    ];
    headers.push(...Array(numSlack).fill().map((_, i) => `S${i + 1}`));
    headers.push(...Array(numSurplus).fill().map((_, i) => `E${i + 1}`));
    headers.push('Z', 'RHS');
    tableau.push(headers);
    tableau.push(foRow);

    // Filas de las restricciones
    let slackCount = 0;
    let surplusCount = 0;
    restricciones.forEach((r, i) => {
        const row = [
            'S' + (slackCount + 1),
            ...vars.map(v => r.vars[v] || 0)
        ];
        // Rellenar con ceros para las variables de holgura/exceso
        row.push(...Array(numSlack + numSurplus).fill(0));

        if (r.signo === '<=') {
            row[1 + numVars + slackCount] = 1;
            baseVars.push(`S${slackCount + 1}`);
            slackCount++;
        } else if (r.signo === '>=') {
            row[1 + numVars + numSlack + surplusCount] = -1;
            baseVars.push(`E${surplusCount + 1}`);
            surplusCount++;
        }
        
        row.push(0, r.rhs);
        tableau.push(row);
    });
    
    // Asignar las variables de base
    for (let i = 1; i < tableau.length; i++) {
        tableau[i][0] = baseVars[i - 1] || 'Z'; 
    }

    return tableau;
}


// Resuelve el tableau
function resolverSimplex(initialTableau) {
    let tableau = initialTableau.map(row => [...row]); // Clonar el tableau
    const tableaus = [];

    while (true) {
        tableaus.push(tableau.map(row => [...row])); // Guardar cada iteración

        // Encontrar columna pivote
        let pivotColIndex = 1;
        let mostNegative = 0;
        for (let j = 1; j < tableau[0].length - 1; j++) {
            if (tableau[1][j] < mostNegative) {
                mostNegative = tableau[1][j];
                pivotColIndex = j;
            }
        }
        if (mostNegative >= 0) {
            break; // Solución óptima encontrada
        }

        // Encontrar fila pivote (criterio del ratio mínimo)
        let minRatio = Infinity;
        let pivotRowIndex = -1;
        for (let i = 2; i < tableau.length; i++) {
            if (tableau[i][pivotColIndex] > 0) {
                const ratio = tableau[i][tableau[0].length - 1] / tableau[i][pivotColIndex];
                if (ratio < minRatio) {
                    minRatio = ratio;
                    pivotRowIndex = i;
                }
            }
        }
        if (pivotRowIndex === -1) {
            return { error: 'El problema no tiene solución acotada.' };
        }
        
        // Realizar la operación pivote
        const pivotElement = tableau[pivotRowIndex][pivotColIndex];
        
        // Normalizar fila pivote
        for (let j = 1; j < tableau[0].length; j++) {
            tableau[pivotRowIndex][j] /= pivotElement;
        }

        // Hacer 0 los otros elementos de la columna pivote
        for (let i = 1; i < tableau.length; i++) {
            if (i !== pivotRowIndex) {
                const factor = tableau[i][pivotColIndex];
                for (let j = 1; j < tableau[0].length; j++) {
                    tableau[i][j] -= factor * tableau[pivotRowIndex][j];
                }
            }
        }
        
        // Actualizar la variable de base
        tableau[pivotRowIndex][0] = tableau[0][pivotColIndex];
    }
    
    return { tableaus, finalTableau: tableau };
}

// ====== COMPONENTE DE REACT PARA LA INTERFAZ DE USUARIO ======

const MetodoSimplex = () => {
    // Estado para los datos de la interfaz
    const [foInput, setFoInput] = useState('');
    const [tipoOpt, setTipoOpt] = useState('Maximizar');
    const [restricciones, setRestricciones] = useState([]);
    const [restriccionInput, setRestriccionInput] = useState('');
    
    // Estado para los resultados del cálculo
    const [tableaus, setTableaus] = useState([]);
    const [resultadoFinal, setResultadoFinal] = useState(null);
    const [error, setError] = useState(null);
    
    // Maneja la adición de una restricción
    const agregarRestriccion = () => {
        const textoRestriccion = restriccionInput.trim();
        if (textoRestriccion) {
            setRestricciones([...restricciones, textoRestriccion]);
            setRestriccionInput('');
        }
    };
    
    // Maneja el cálculo del método Simplex
    const resolverProblema = () => {
        setTableaus([]);
        setResultadoFinal(null);
        setError(null);
        
        if (!foInput || restricciones.length === 0) {
            setError('Por favor, ingrese la función objetivo y al menos una restricción.');
            return;
        }
        
        try {
            const fo = parseInput(foInput, tipoOpt);
            const restr = restricciones.map(r => parseInput(r, null));
            
            const initialTableau = construirTableau(fo, restr);
            const solution = resolverSimplex(initialTableau);
            
            if (solution.error) {
                setError(solution.error);
            } else {
                setTableaus(solution.tableaus);
                setResultadoFinal(solution.finalTableau);
            }
        } catch (e) {
            console.error(e);
            setError('Hubo un error al procesar los datos. Verifique el formato.');
        }
    };
    
    // Maneja la limpieza de los campos
    const limpiarCampos = () => {
        setFoInput('');
        setRestricciones([]);
        setRestriccionInput('');
        setTableaus([]);
        setResultadoFinal(null);
        setError(null);
    };
    
    // Genera la tabla de cada iteración del tableau
    const renderTableau = (tableau, index) => {
        if (!tableau || tableau.length < 1) return null;
        const headers = tableau[0];
        const data = tableau.slice(1);
    
        return (
            <div key={index} className="table-responsive mb-4">
                <h6 className="mt-3 mb-2 text-center">Iteración {index}</h6>
                <Table bordered size="sm" className="text-center align-middle">
                    <thead>
                        <tr>
                            {headers.map((header, i) => (
                                <th key={i}>{header}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {data.map((row, i) => (
                            <tr key={i}>
                                {row.map((cell, j) => (
                                    <td key={j}>{typeof cell === 'number' ? cell.toFixed(2) : cell}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </div>
        );
    };

    // Muestra los resultados finales
    const renderResultadoFinal = () => {
        if (!resultadoFinal) return null;
        
        const zValue = resultadoFinal[1][resultadoFinal[1].length - 1];
        const headers = resultadoFinal[0];
        const resultadoVariables = {};
    
        // Obtener valores de las variables
        for (let i = 1; i < headers.length - 2; i++) {
            const varName = headers[i];
            let varValue = 0;
            for (let j = 2; j < resultadoFinal.length; j++) {
                if (resultadoFinal[j][0] === varName) {
                    varValue = resultadoFinal[j][resultadoFinal[j].length - 1];
                    break;
                }
            }
            resultadoVariables[varName] = varValue;
        }

        return (
            <div className="mt-4">
                <h5 className="text-center text-success">Solución Óptima Encontrada</h5>
                <ListGroup className="mb-4">
                    <ListGroup.Item>
                        **Z =** {zValue.toFixed(2)}
                    </ListGroup.Item>
                    {Object.entries(resultadoVariables).map(([name, value]) => (
                        <ListGroup.Item key={name}>
                            **{name} =** {value.toFixed(2)}
                        </ListGroup.Item>
                    ))}
                </ListGroup>
            </div>
        );
    };
    
    return (
        <Card className="border-info shadow-sm">
            <Card.Header className="bg-info text-white h4">Método Simplex</Card.Header>
            <Card.Body>
                <p>Implementación del **algoritmo Simplex** para resolver problemas de Programación Lineal.</p>
    
                {/* Sección de la Función Objetivo */}
                <Form className="mb-4">
                    <Form.Label>Función Objetivo (Ej: 3x1 + 5x2)</Form.Label>
                    <InputGroup>
                        <Form.Control 
                            type="text" 
                            placeholder="Ej: 3x1 + 5x2" 
                            value={foInput} 
                            onChange={(e) => setFoInput(e.target.value)}
                        />
                        <Form.Select 
                            value={tipoOpt} 
                            onChange={(e) => setTipoOpt(e.target.value)}
                        >
                            <option value="Maximizar">Maximizar</option>
                            <option value="Minimizar">Minimizar</option>
                        </Form.Select>
                    </InputGroup>
                </Form>
    
                {/* Sección de Restricciones */}
                <Form className="mb-4">
                    <Form.Label>Restricciones (Ej: 1x1 + 2x2 &lt;= 10)</Form.Label>
                    <InputGroup className="mb-3">
                        <Form.Control 
                            type="text" 
                            placeholder="Ej: 1x1 + 2x2 <= 10" 
                            value={restriccionInput} 
                            onChange={(e) => setRestriccionInput(e.target.value)}
                            onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault(); // Evitar el envío del formulario
                                    agregarRestriccion();
                                }
                            }}
                        />
                        <Button variant="secondary" onClick={agregarRestriccion}>
                            Agregar
                        </Button>
                    </InputGroup>
                    <ListGroup>
                        {restricciones.map((r, index) => (
                            <ListGroup.Item key={index}>{r}</ListGroup.Item>
                        ))}
                    </ListGroup>
                </Form>
    
                {/* Botones de acción */}
                <div className="d-flex justify-content-between mb-4">
                    <Button variant="primary" onClick={resolverProblema}>
                        Resolver Simplex
                    </Button>
                    <Button variant="danger" onClick={limpiarCampos}>
                        Limpiar Todo
                    </Button>
                </div>

                {/* Área de resultados */}
                {error && <div className="alert alert-danger">{error}</div>}
                {tableaus.map(renderTableau)}
                {renderResultadoFinal()}
            </Card.Body>
        </Card>
    );
};

export default MetodoSimplex;