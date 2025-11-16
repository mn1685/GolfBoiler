import { useState, useEffect } from 'react';
import {
    Box,
    Container,
    Heading,
    VStack,
    HStack,
    Stat,
    StatLabel,
    StatNumber,
    StatHelpText,
    Grid,
    GridItem,
    Table,
    Thead,
    Tbody,
    Tr,
    Th,
    Td,
    Button,
    useToast,
    Tabs,
    TabList,
    TabPanels,
    Tab,
    TabPanel,
    IconButton,
    Text,
    Card,
    CardHeader,
    CardBody,
    Select,
    Badge,
    Spinner,
} from '@chakra-ui/react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title } from 'chart.js';
import { Pie, Bar, Line } from 'react-chartjs-2';
import { FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import GolfShotForm from './GolfShotForm';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title);

const GolfDashboard = () => {
    const [shots, setShots] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editingShot, setEditingShot] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [filters, setFilters] = useState({
        club: '',
        shotType: '',
    });
    const toast = useToast();

    useEffect(() => {
        fetchShots();
        fetchStats();
    }, [filters]);

    const fetchShots = async () => {
        try {
            const token = localStorage.getItem('token');
            const queryParams = new URLSearchParams();
            if (filters.club) queryParams.append('club', filters.club);
            if (filters.shotType) queryParams.append('shotType', filters.shotType);

            const response = await fetch(
                `http://localhost:3000/api/golf-shots?${queryParams.toString()}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();
            if (data.success) {
                setShots(data.data);
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to fetch golf shots',
                status: 'error',
                duration: 3000,
                isClosable: true,
            });
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const queryParams = new URLSearchParams();
            if (filters.club) queryParams.append('club', filters.club);
            if (filters.shotType) queryParams.append('shotType', filters.shotType);

            const response = await fetch(
                `http://localhost:3000/api/golf-shots/stats?${queryParams.toString()}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();
            if (data.success) {
                setStats(data.data);
            }
        } catch (error) {
            console.error('Failed to fetch stats:', error);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this shot?')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:3000/api/golf-shots/${id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await response.json();
            if (data.success) {
                toast({
                    title: 'Success',
                    description: 'Shot deleted successfully',
                    status: 'success',
                    duration: 3000,
                    isClosable: true,
                });
                fetchShots();
                fetchStats();
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to delete shot',
                status: 'error',
                duration: 3000,
                isClosable: true,
            });
        }
    };

    const handleShotAdded = () => {
        setShowForm(false);
        setEditingShot(null);
        fetchShots();
        fetchStats();
    };

    // Chart data preparation
    const clubDistanceData = stats?.byClub
        ? {
              labels: stats.byClub.map((item) => item._id),
              datasets: [
                  {
                      label: 'Average Distance (yards)',
                      data: stats.byClub.map((item) => item.avgDistance?.toFixed(1) || 0),
                      backgroundColor: 'rgba(54, 162, 235, 0.5)',
                      borderColor: 'rgba(54, 162, 235, 1)',
                      borderWidth: 1,
                  },
              ],
          }
        : null;

    const directionData = stats?.byDirection
        ? {
              labels: stats.byDirection.map((item) => item._id),
              datasets: [
                  {
                      data: stats.byDirection.map((item) => item.count),
                      backgroundColor: [
                          '#FF6384',
                          '#36A2EB',
                          '#FFCE56',
                          '#4BC0C0',
                          '#9966FF',
                          '#FF9F40',
                          '#FF6384',
                      ],
                  },
              ],
          }
        : null;

    const qualityData = stats?.byQuality
        ? {
              labels: stats.byQuality.map((item) => item._id || 'Unknown'),
              datasets: [
                  {
                      data: stats.byQuality.map((item) => item.count),
                      backgroundColor: ['#48BB78', '#4299E1', '#ECC94B', '#F56565'],
                  },
              ],
          }
        : null;

    const shotsOverTimeData = stats?.overTime
        ? {
              labels: stats.overTime.map(
                  (item) => `${item._id.year}-${String(item._id.month).padStart(2, '0')}`
              ),
              datasets: [
                  {
                      label: 'Number of Shots',
                      data: stats.overTime.map((item) => item.count),
                      borderColor: 'rgb(75, 192, 192)',
                      backgroundColor: 'rgba(75, 192, 192, 0.2)',
                      tension: 0.1,
                  },
              ],
          }
        : null;

    if (loading) {
        return (
            <Container maxW="container.xl" py={8} centerContent>
                <Spinner size="xl" />
            </Container>
        );
    }

    return (
        <Container maxW="container.xl" py={8}>
            <VStack spacing={6} align="stretch">
                <HStack justify="space-between">
                    <Heading>Golf Shot Analyzer</Heading>
                    <Button
                        leftIcon={<FaPlus />}
                        colorScheme="blue"
                        onClick={() => setShowForm(!showForm)}
                    >
                        {showForm ? 'Hide Form' : 'Add Shot'}
                    </Button>
                </HStack>

                {showForm && (
                    <GolfShotForm
                        onShotAdded={handleShotAdded}
                        editingShot={editingShot}
                        onCancel={() => {
                            setShowForm(false);
                            setEditingShot(null);
                        }}
                    />
                )}

                <Tabs>
                    <TabList>
                        <Tab>Overview</Tab>
                        <Tab>Statistics</Tab>
                        <Tab>Shot History</Tab>
                    </TabList>

                    <TabPanels>
                        <TabPanel>
                            <VStack spacing={6} align="stretch">
                                {stats?.overall && (
                                    <Grid templateColumns="repeat(4, 1fr)" gap={4}>
                                        <GridItem>
                                            <Card>
                                                <CardBody>
                                                    <Stat>
                                                        <StatLabel>Total Shots</StatLabel>
                                                        <StatNumber>
                                                            {stats.overall.totalShots || 0}
                                                        </StatNumber>
                                                    </Stat>
                                                </CardBody>
                                            </Card>
                                        </GridItem>
                                        <GridItem>
                                            <Card>
                                                <CardBody>
                                                    <Stat>
                                                        <StatLabel>Avg Distance</StatLabel>
                                                        <StatNumber>
                                                            {stats.overall.avgDistance?.toFixed(1) || 0} yds
                                                        </StatNumber>
                                                    </Stat>
                                                </CardBody>
                                            </Card>
                                        </GridItem>
                                        <GridItem>
                                            <Card>
                                                <CardBody>
                                                    <Stat>
                                                        <StatLabel>Max Distance</StatLabel>
                                                        <StatNumber>
                                                            {stats.overall.maxDistance?.toFixed(1) || 0} yds
                                                        </StatNumber>
                                                    </Stat>
                                                </CardBody>
                                            </Card>
                                        </GridItem>
                                        <GridItem>
                                            <Card>
                                                <CardBody>
                                                    <Stat>
                                                        <StatLabel>Avg Accuracy</StatLabel>
                                                        <StatNumber>
                                                            {stats.overall.avgAccuracy?.toFixed(1) || 0} yds
                                                        </StatNumber>
                                                        <StatHelpText>From target</StatHelpText>
                                                    </Stat>
                                                </CardBody>
                                            </Card>
                                        </GridItem>
                                    </Grid>
                                )}

                                <HStack spacing={4}>
                                    <Select
                                        placeholder="All Clubs"
                                        value={filters.club}
                                        onChange={(e) =>
                                            setFilters({ ...filters, club: e.target.value })
                                        }
                                    >
                                        <option value="Driver">Driver</option>
                                        <option value="3 Wood">3 Wood</option>
                                        <option value="5 Wood">5 Wood</option>
                                        <option value="7 Wood">7 Wood</option>
                                        <option value="Hybrid">Hybrid</option>
                                        <option value="3 Iron">3 Iron</option>
                                        <option value="4 Iron">4 Iron</option>
                                        <option value="5 Iron">5 Iron</option>
                                        <option value="6 Iron">6 Iron</option>
                                        <option value="7 Iron">7 Iron</option>
                                        <option value="8 Iron">8 Iron</option>
                                        <option value="9 Iron">9 Iron</option>
                                        <option value="PW">Pitching Wedge</option>
                                        <option value="GW">Gap Wedge</option>
                                        <option value="SW">Sand Wedge</option>
                                        <option value="LW">Lob Wedge</option>
                                        <option value="Putter">Putter</option>
                                    </Select>

                                    <Select
                                        placeholder="All Shot Types"
                                        value={filters.shotType}
                                        onChange={(e) =>
                                            setFilters({ ...filters, shotType: e.target.value })
                                        }
                                    >
                                        <option value="Drive">Drive</option>
                                        <option value="Approach">Approach</option>
                                        <option value="Chip">Chip</option>
                                        <option value="Pitch">Pitch</option>
                                        <option value="Bunker">Bunker</option>
                                        <option value="Putt">Putt</option>
                                    </Select>

                                    <Button
                                        onClick={() => setFilters({ club: '', shotType: '' })}
                                        variant="outline"
                                    >
                                        Clear Filters
                                    </Button>
                                </HStack>
                            </VStack>
                        </TabPanel>

                        <TabPanel>
                            <Grid templateColumns="repeat(2, 1fr)" gap={6}>
                                {clubDistanceData && (
                                    <GridItem>
                                        <Card>
                                            <CardHeader>
                                                <Heading size="md">Average Distance by Club</Heading>
                                            </CardHeader>
                                            <CardBody>
                                                <Bar
                                                    data={clubDistanceData}
                                                    options={{
                                                        responsive: true,
                                                        plugins: {
                                                            legend: { display: false },
                                                        },
                                                    }}
                                                />
                                            </CardBody>
                                        </Card>
                                    </GridItem>
                                )}

                                {directionData && (
                                    <GridItem>
                                        <Card>
                                            <CardHeader>
                                                <Heading size="md">Shot Direction</Heading>
                                            </CardHeader>
                                            <CardBody>
                                                <Pie
                                                    data={directionData}
                                                    options={{
                                                        responsive: true,
                                                        plugins: {
                                                            legend: { position: 'bottom' },
                                                        },
                                                    }}
                                                />
                                            </CardBody>
                                        </Card>
                                    </GridItem>
                                )}

                                {qualityData && (
                                    <GridItem>
                                        <Card>
                                            <CardHeader>
                                                <Heading size="md">Shot Quality</Heading>
                                            </CardHeader>
                                            <CardBody>
                                                <Pie
                                                    data={qualityData}
                                                    options={{
                                                        responsive: true,
                                                        plugins: {
                                                            legend: { position: 'bottom' },
                                                        },
                                                    }}
                                                />
                                            </CardBody>
                                        </Card>
                                    </GridItem>
                                )}

                                {shotsOverTimeData && (
                                    <GridItem>
                                        <Card>
                                            <CardHeader>
                                                <Heading size="md">Shots Over Time</Heading>
                                            </CardHeader>
                                            <CardBody>
                                                <Line
                                                    data={shotsOverTimeData}
                                                    options={{
                                                        responsive: true,
                                                        plugins: {
                                                            legend: { display: false },
                                                        },
                                                    }}
                                                />
                                            </CardBody>
                                        </Card>
                                    </GridItem>
                                )}

                                {stats?.byClub && stats.byClub.length > 0 && (
                                    <GridItem colSpan={2}>
                                        <Card>
                                            <CardHeader>
                                                <Heading size="md">Club Statistics</Heading>
                                            </CardHeader>
                                            <CardBody>
                                                <Table variant="simple">
                                                    <Thead>
                                                        <Tr>
                                                            <Th>Club</Th>
                                                            <Th isNumeric>Shots</Th>
                                                            <Th isNumeric>Avg Distance</Th>
                                                            <Th isNumeric>Max Distance</Th>
                                                            <Th isNumeric>Min Distance</Th>
                                                            <Th isNumeric>Avg Accuracy</Th>
                                                        </Tr>
                                                    </Thead>
                                                    <Tbody>
                                                        {stats.byClub.map((club) => (
                                                            <Tr key={club._id}>
                                                                <Td>{club._id}</Td>
                                                                <Td isNumeric>{club.count}</Td>
                                                                <Td isNumeric>
                                                                    {club.avgDistance?.toFixed(1) || 0}
                                                                </Td>
                                                                <Td isNumeric>
                                                                    {club.maxDistance?.toFixed(1) || 0}
                                                                </Td>
                                                                <Td isNumeric>
                                                                    {club.minDistance?.toFixed(1) || 0}
                                                                </Td>
                                                                <Td isNumeric>
                                                                    {club.avgAccuracy?.toFixed(1) || 0}
                                                                </Td>
                                                            </Tr>
                                                        ))}
                                                    </Tbody>
                                                </Table>
                                            </CardBody>
                                        </Card>
                                    </GridItem>
                                )}
                            </Grid>
                        </TabPanel>

                        <TabPanel>
                            <Card>
                                <CardHeader>
                                    <Heading size="md">Recent Shots</Heading>
                                </CardHeader>
                                <CardBody>
                                    {shots.length === 0 ? (
                                        <Text>No shots recorded yet. Add your first shot above!</Text>
                                    ) : (
                                        <Table variant="simple">
                                            <Thead>
                                                <Tr>
                                                    <Th>Date</Th>
                                                    <Th>Club</Th>
                                                    <Th>Type</Th>
                                                    <Th isNumeric>Distance</Th>
                                                    <Th>Direction</Th>
                                                    <Th>Quality</Th>
                                                    <Th>Actions</Th>
                                                </Tr>
                                            </Thead>
                                            <Tbody>
                                                {shots.map((shot) => (
                                                    <Tr key={shot._id}>
                                                        <Td>
                                                            {new Date(shot.date).toLocaleDateString()}
                                                        </Td>
                                                        <Td>{shot.club}</Td>
                                                        <Td>{shot.shotType}</Td>
                                                        <Td isNumeric>{shot.distance} yds</Td>
                                                        <Td>{shot.direction}</Td>
                                                        <Td>
                                                            <Badge
                                                                colorScheme={
                                                                    shot.quality === 'Excellent'
                                                                        ? 'green'
                                                                        : shot.quality === 'Good'
                                                                        ? 'blue'
                                                                        : shot.quality === 'Average'
                                                                        ? 'yellow'
                                                                        : 'red'
                                                                }
                                                            >
                                                                {shot.quality}
                                                            </Badge>
                                                        </Td>
                                                        <Td>
                                                            <HStack>
                                                                <IconButton
                                                                    size="sm"
                                                                    icon={<FaEdit />}
                                                                    onClick={() => {
                                                                        setEditingShot(shot);
                                                                        setShowForm(true);
                                                                    }}
                                                                />
                                                                <IconButton
                                                                    size="sm"
                                                                    icon={<FaTrash />}
                                                                    colorScheme="red"
                                                                    onClick={() =>
                                                                        handleDelete(shot._id)
                                                                    }
                                                                />
                                                            </HStack>
                                                        </Td>
                                                    </Tr>
                                                ))}
                                            </Tbody>
                                        </Table>
                                    )}
                                </CardBody>
                            </Card>
                        </TabPanel>
                    </TabPanels>
                </Tabs>
            </VStack>
        </Container>
    );
};

export default GolfDashboard;
