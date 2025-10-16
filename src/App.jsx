import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
import MetodosIO from './MetodosIO'; 

// Se agregó un nuevo objeto para el método de Vogel desbalanceado
const metodos = [
  { id: 'grafico', nombre: 'Método Gráfico' },
  { id: 'simplex', nombre: 'Método Simplex' },
  { id: 'simplex-max', nombre: 'Método Simplex Maximización' },
  { id: 'minimo-corto', nombre: 'Método Mínimo Costo' },
  { id: 'esquina-noreste', nombre: 'Método Esquina Noroeste' },
  { id: 'aproximacion-vogel', nombre: 'Método de Aproximación Vogel' },
  { id: 'aproximacion-vogel-desbalanceado', nombre: 'Método de Aproximación Vogel (Desbalanceado)' },
  { id: 'asignacion-optima-inicial', nombre: 'Modelo de Asignación con Solución Óptima Inicial' },
  { id: 'asignacion-sin-optima', nombre: 'Modelo de Asignación sin Solución Óptima Inicial' },
];

function App() {
  const [metodoSeleccionado, setMetodoSeleccionado] = useState(null);

  return (
    <div className="min-h-screen bg-gray-100 font-inter">
      <nav className="bg-primary shadow-lg p-3 text-white text-center">
        <h1 className="h4 font-weight-bold">Investigación de Operaciones - Métodos de Optimización</h1>
      </nav>
      <Container fluid className="py-4">
        <Row>
          <Col md={3} className="mb-4">
            <Card className="shadow-sm">
              <Card.Header className="bg-light font-weight-bold">
                MÉTODOS DISPONIBLES
              </Card.Header>
              <Card.Body className="p-0">
                <div className="d-grid gap-2">
                  {metodos.map((metodo) => (
                    <Button
                      key={metodo.id}
                      variant={metodoSeleccionado === metodo.id ? 'primary' : 'outline-primary'}
                      onClick={() => setMetodoSeleccionado(metodo.id)}
                      className="text-left rounded-0 border-0 border-bottom"
                      style={{ fontSize: '0.9rem', padding: '10px 15px' }}
                    >
                      {metodo.nombre}
                    </Button>
                  ))}
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col md={9}>
            <Card className="shadow-lg p-4">
              <Card.Body>
                {metodoSeleccionado ? (
                  <MetodosIO metodoId={metodoSeleccionado} />
                ) : (
                  <div className="text-center p-5">
                    <h2 className="text-secondary mb-3">
                      Selecciona un método para empezar
                    </h2>
                    <p className="text-muted">
                      Utiliza el menú de la izquierda para desplegar la funcionalidad deseada.
                    </p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default App;