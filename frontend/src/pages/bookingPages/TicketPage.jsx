import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '@mui/material/styles';
import {
	Box,
	Container,
	Typography,
	Paper,
	Button,
	Stack,
	Alert,
	IconButton,
	CircularProgress,
	Grid,
	Chip,
	Table,
	TableBody,
	TableCell,
	TableRow,
	TableContainer,
} from '@mui/material';
import {
	ArrowBack as ArrowBackIcon,
	Movie as MovieIcon,
	LocationOn as LocationOnIcon,
	AccessTime as TimeIcon,
	EventSeat as SeatIcon,
	CheckCircle as CheckCircleIcon,
	Download as DownloadIcon,
	ConfirmationNumber as TicketIcon,
} from '@mui/icons-material';
import { getTicket } from '../../services/bookingService';
import { getMovieById } from '../../services/movie.public.service';

const formatDateTime = (dateString) => {
	if (!dateString) return '—';
	try {
		const date = new Date(dateString);
		return date.toLocaleString('en-IN', {
			weekday: 'long',
			day: '2-digit',
			month: 'long',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
			hour12: true,
		});
	} catch {
		return String(dateString);
	}
};

const TicketPage = () => {
	const theme = useTheme();
	const { bookingId } = useParams();
	const navigate = useNavigate();
	const [ticket, setTicket] = useState(null);
	const [movieName, setMovieName] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	useEffect(() => {
		const fetchTicket = async () => {
			try {
				const ticketData = await getTicket(bookingId);
				setTicket(ticketData);
				setError(null);

				if (ticketData?.movieId) {
					const movie = await getMovieById(ticketData.movieId);
					setMovieName(movie?.title ?? movie?.name ?? null);
				}
			} catch (err) {
				setError(err.message || 'Failed to load ticket');
			} finally {
				setLoading(false);
			}
		};

		if (bookingId) fetchTicket();
	}, [bookingId]);

	const handleDownload = () => window.print();

	const isConfirmed =
		ticket?.status === 'CONFIRMED' ||
		ticket?.bookingStatus === 'CONFIRMED';

	const movieTitle =
		movieName || ticket?.movieTitle || ticket?.movie?.title || '—';

	const theatreName = ticket?.theatreName || '—';
	const screenName = ticket?.screenName || '—';
	const showTime = formatDateTime(ticket?.showStartTime);
	const seats = Array.isArray(ticket?.seats) ? ticket.seats.join(', ') : '—';
	const totalAmount = ticket?.totalAmount ?? ticket?.total ?? null;

	if (loading) {
		return (
			<Box sx={{ py: 4 }}>
				<Container maxWidth="md" sx={{ textAlign: 'center' }}>
					<CircularProgress />
				</Container>
			</Box>
		);
	}

	return (
		<Box sx={{ py: 4 }} className="ticket-page">
			<Container maxWidth="md">
				<Stack direction="row" alignItems="center" spacing={2} className="no-print">
					<IconButton onClick={() => navigate('/')}>
						<ArrowBackIcon />
					</IconButton>
					<Typography variant="h5" fontWeight={700}>
						Your Ticket
					</Typography>
				</Stack>

				{error && (
					<Alert severity="error" sx={{ mt: 2 }}>
						{error}
					</Alert>
				)}

				{ticket && (
					<Paper sx={{ mt: 3, borderRadius: 3, overflow: 'hidden' }}>
						<Box
							sx={{
								p: 3,
								background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
								color: '#fff',
							}}
						>
							<Stack direction="row" spacing={2} alignItems="center">
								<TicketIcon />
								<Box>
									<Typography variant="h6">{movieTitle}</Typography>
									<Typography variant="body2">
										Booking ID: {bookingId}
									</Typography>
								</Box>
								{isConfirmed && (
									<Chip
										label="Confirmed"
										color="success"
										icon={<CheckCircleIcon />}
									/>
								)}
							</Stack>
						</Box>

						<Box sx={{ p: 3 }}>
							<Grid container spacing={2}>
								<Grid item xs={12} md={6}>
									<Typography><b>Theatre:</b> {theatreName}</Typography>
									<Typography><b>Screen:</b> {screenName}</Typography>
									<Typography><b>Show Time:</b> {showTime}</Typography>
								</Grid>
								<Grid item xs={12} md={6}>
									<Typography><b>Seats:</b> {seats}</Typography>
									{totalAmount != null && (
										<Typography><b>Total:</b> ₹{totalAmount}</Typography>
									)}
								</Grid>
							</Grid>
						</Box>

						<Box
							className="no-print"
							sx={{ p: 2, borderTop: '1px solid #ddd', textAlign: 'center' }}
						>
							<Button
								startIcon={<DownloadIcon />}
								variant="outlined"
								onClick={handleDownload}
							>
								Download / Print
							</Button>
						</Box>
					</Paper>
				)}
			</Container>

			{/* Print styles */}
			<style>{`
				@media print {
					.no-print { display: none !important; }
					.ticket-page { padding: 0 !important; }
				}
			`}</style>
		</Box>
	);
};

export default TicketPage;
