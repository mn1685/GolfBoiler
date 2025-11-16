import { useState } from 'react';
import {
    Box,
    Button,
    FormControl,
    FormLabel,
    Input,
    Select,
    Textarea,
    VStack,
    HStack,
    useToast,
    NumberInput,
    NumberInputField,
    NumberInputStepper,
    NumberIncrementStepper,
    NumberDecrementStepper,
} from '@chakra-ui/react';

const GolfShotForm = ({ onShotAdded, editingShot = null, onCancel }) => {
    const toast = useToast();
    const [formData, setFormData] = useState(
        editingShot || {
            date: new Date().toISOString().split('T')[0],
            club: 'Driver',
            shotType: 'Drive',
            distance: 0,
            targetDistance: 0,
            accuracy: 0,
            direction: 'Straight',
            lie: 'Tee',
            courseName: '',
            holeNumber: 1,
            weather: 'Sunny',
            windSpeed: 0,
            temperature: 70,
            elevation: 0,
            carry: 0,
            roll: 0,
            notes: '',
            quality: 'Good',
        }
    );

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleNumberChange = (name, value) => {
        setFormData((prev) => ({
            ...prev,
            [name]: parseFloat(value) || 0,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem('token');
            const url = editingShot
                ? `http://localhost:3000/api/golf-shots/${editingShot._id}`
                : 'http://localhost:3000/api/golf-shots';
            const method = editingShot ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (data.success) {
                toast({
                    title: editingShot ? 'Shot Updated' : 'Shot Added',
                    description: data.message,
                    status: 'success',
                    duration: 3000,
                    isClosable: true,
                });

                // Reset form if adding new shot
                if (!editingShot) {
                    setFormData({
                        date: new Date().toISOString().split('T')[0],
                        club: 'Driver',
                        shotType: 'Drive',
                        distance: 0,
                        targetDistance: 0,
                        accuracy: 0,
                        direction: 'Straight',
                        lie: 'Tee',
                        courseName: '',
                        holeNumber: 1,
                        weather: 'Sunny',
                        windSpeed: 0,
                        temperature: 70,
                        elevation: 0,
                        carry: 0,
                        roll: 0,
                        notes: '',
                        quality: 'Good',
                    });
                }

                if (onShotAdded) onShotAdded(data.data);
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            toast({
                title: 'Error',
                description: error.message,
                status: 'error',
                duration: 5000,
                isClosable: true,
            });
        }
    };

    return (
        <Box as="form" onSubmit={handleSubmit} p={4} borderWidth="1px" borderRadius="lg">
            <VStack spacing={4} align="stretch">
                <HStack spacing={4}>
                    <FormControl isRequired>
                        <FormLabel>Date</FormLabel>
                        <Input
                            type="date"
                            name="date"
                            value={formData.date}
                            onChange={handleChange}
                        />
                    </FormControl>

                    <FormControl isRequired>
                        <FormLabel>Club</FormLabel>
                        <Select name="club" value={formData.club} onChange={handleChange}>
                            <option value="Driver">Driver</option>
                            <option value="3 Wood">3 Wood</option>
                            <option value="5 Wood">5 Wood</option>
                            <option value="7 Wood">7 Wood</option>
                            <option value="Hybrid">Hybrid</option>
                            <option value="2 Iron">2 Iron</option>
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
                    </FormControl>

                    <FormControl isRequired>
                        <FormLabel>Shot Type</FormLabel>
                        <Select name="shotType" value={formData.shotType} onChange={handleChange}>
                            <option value="Drive">Drive</option>
                            <option value="Approach">Approach</option>
                            <option value="Chip">Chip</option>
                            <option value="Pitch">Pitch</option>
                            <option value="Bunker">Bunker</option>
                            <option value="Putt">Putt</option>
                        </Select>
                    </FormControl>
                </HStack>

                <HStack spacing={4}>
                    <FormControl isRequired>
                        <FormLabel>Distance (yards)</FormLabel>
                        <NumberInput
                            min={0}
                            value={formData.distance}
                            onChange={(value) => handleNumberChange('distance', value)}
                        >
                            <NumberInputField name="distance" />
                            <NumberInputStepper>
                                <NumberIncrementStepper />
                                <NumberDecrementStepper />
                            </NumberInputStepper>
                        </NumberInput>
                    </FormControl>

                    <FormControl>
                        <FormLabel>Target Distance (yards)</FormLabel>
                        <NumberInput
                            min={0}
                            value={formData.targetDistance}
                            onChange={(value) => handleNumberChange('targetDistance', value)}
                        >
                            <NumberInputField name="targetDistance" />
                            <NumberInputStepper>
                                <NumberIncrementStepper />
                                <NumberDecrementStepper />
                            </NumberInputStepper>
                        </NumberInput>
                    </FormControl>

                    <FormControl>
                        <FormLabel>Accuracy (yards from target)</FormLabel>
                        <NumberInput
                            min={0}
                            value={formData.accuracy}
                            onChange={(value) => handleNumberChange('accuracy', value)}
                        >
                            <NumberInputField name="accuracy" />
                            <NumberInputStepper>
                                <NumberIncrementStepper />
                                <NumberDecrementStepper />
                            </NumberInputStepper>
                        </NumberInput>
                    </FormControl>
                </HStack>

                <HStack spacing={4}>
                    <FormControl>
                        <FormLabel>Direction</FormLabel>
                        <Select
                            name="direction"
                            value={formData.direction}
                            onChange={handleChange}
                        >
                            <option value="Straight">Straight</option>
                            <option value="Left">Left</option>
                            <option value="Right">Right</option>
                            <option value="Pull">Pull</option>
                            <option value="Push">Push</option>
                            <option value="Hook">Hook</option>
                            <option value="Slice">Slice</option>
                        </Select>
                    </FormControl>

                    <FormControl>
                        <FormLabel>Lie</FormLabel>
                        <Select name="lie" value={formData.lie} onChange={handleChange}>
                            <option value="Tee">Tee</option>
                            <option value="Fairway">Fairway</option>
                            <option value="Rough">Rough</option>
                            <option value="Bunker">Bunker</option>
                            <option value="Green">Green</option>
                            <option value="Fringe">Fringe</option>
                        </Select>
                    </FormControl>

                    <FormControl>
                        <FormLabel>Quality</FormLabel>
                        <Select name="quality" value={formData.quality} onChange={handleChange}>
                            <option value="Excellent">Excellent</option>
                            <option value="Good">Good</option>
                            <option value="Average">Average</option>
                            <option value="Poor">Poor</option>
                        </Select>
                    </FormControl>
                </HStack>

                <HStack spacing={4}>
                    <FormControl>
                        <FormLabel>Course Name</FormLabel>
                        <Input
                            type="text"
                            name="courseName"
                            value={formData.courseName}
                            onChange={handleChange}
                        />
                    </FormControl>

                    <FormControl>
                        <FormLabel>Hole Number</FormLabel>
                        <NumberInput
                            min={1}
                            max={18}
                            value={formData.holeNumber}
                            onChange={(value) => handleNumberChange('holeNumber', value)}
                        >
                            <NumberInputField name="holeNumber" />
                            <NumberInputStepper>
                                <NumberIncrementStepper />
                                <NumberDecrementStepper />
                            </NumberInputStepper>
                        </NumberInput>
                    </FormControl>
                </HStack>

                <HStack spacing={4}>
                    <FormControl>
                        <FormLabel>Weather</FormLabel>
                        <Select name="weather" value={formData.weather} onChange={handleChange}>
                            <option value="Sunny">Sunny</option>
                            <option value="Cloudy">Cloudy</option>
                            <option value="Rainy">Rainy</option>
                            <option value="Windy">Windy</option>
                            <option value="Cold">Cold</option>
                            <option value="Hot">Hot</option>
                        </Select>
                    </FormControl>

                    <FormControl>
                        <FormLabel>Wind Speed (mph)</FormLabel>
                        <NumberInput
                            min={0}
                            value={formData.windSpeed}
                            onChange={(value) => handleNumberChange('windSpeed', value)}
                        >
                            <NumberInputField name="windSpeed" />
                            <NumberInputStepper>
                                <NumberIncrementStepper />
                                <NumberDecrementStepper />
                            </NumberInputStepper>
                        </NumberInput>
                    </FormControl>

                    <FormControl>
                        <FormLabel>Temperature (°F)</FormLabel>
                        <NumberInput
                            value={formData.temperature}
                            onChange={(value) => handleNumberChange('temperature', value)}
                        >
                            <NumberInputField name="temperature" />
                            <NumberInputStepper>
                                <NumberIncrementStepper />
                                <NumberDecrementStepper />
                            </NumberInputStepper>
                        </NumberInput>
                    </FormControl>
                </HStack>

                <HStack spacing={4}>
                    <FormControl>
                        <FormLabel>Carry Distance</FormLabel>
                        <NumberInput
                            min={0}
                            value={formData.carry}
                            onChange={(value) => handleNumberChange('carry', value)}
                        >
                            <NumberInputField name="carry" />
                            <NumberInputStepper>
                                <NumberIncrementStepper />
                                <NumberDecrementStepper />
                            </NumberInputStepper>
                        </NumberInput>
                    </FormControl>

                    <FormControl>
                        <FormLabel>Roll Distance</FormLabel>
                        <NumberInput
                            min={0}
                            value={formData.roll}
                            onChange={(value) => handleNumberChange('roll', value)}
                        >
                            <NumberInputField name="roll" />
                            <NumberInputStepper>
                                <NumberIncrementStepper />
                                <NumberDecrementStepper />
                            </NumberInputStepper>
                        </NumberInput>
                    </FormControl>

                    <FormControl>
                        <FormLabel>Elevation (feet)</FormLabel>
                        <NumberInput
                            value={formData.elevation}
                            onChange={(value) => handleNumberChange('elevation', value)}
                        >
                            <NumberInputField name="elevation" />
                            <NumberInputStepper>
                                <NumberIncrementStepper />
                                <NumberDecrementStepper />
                            </NumberInputStepper>
                        </NumberInput>
                    </FormControl>
                </HStack>

                <FormControl>
                    <FormLabel>Notes</FormLabel>
                    <Textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        placeholder="Add any notes about this shot..."
                        rows={3}
                    />
                </FormControl>

                <HStack spacing={4}>
                    <Button type="submit" colorScheme="blue" flex={1}>
                        {editingShot ? 'Update Shot' : 'Add Shot'}
                    </Button>
                    {editingShot && (
                        <Button onClick={onCancel} variant="outline" flex={1}>
                            Cancel
                        </Button>
                    )}
                </HStack>
            </VStack>
        </Box>
    );
};

export default GolfShotForm;
