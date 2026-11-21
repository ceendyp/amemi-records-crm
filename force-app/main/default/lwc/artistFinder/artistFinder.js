import { LightningElement } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';
import searchArtists from '@salesforce/apex/ArtistController.searchArtists';
import getArtistBookings from '@salesforce/apex/ArtistController.getArtistBookings';

const STATUS_BADGE = {
    Pending: 'badge badge-pending',
    Approved: 'badge badge-approved',
    Confirmed: 'badge badge-approved',
    Completed: 'badge badge-completed',
    Cancelled: 'badge badge-cancelled'
};

/**
 * Amemi CRM - Artist Booking Finder.
 * Search artists by name (button or Enter), pick one, see their studio bookings.
 * Shows a spinner while loading, a friendly message when nothing is found,
 * and a readable error instead of failing silently.
 */
export default class ArtistFinder extends NavigationMixin(LightningElement) {
    searchKey = '';
    lastSearch = '';
    artists;
    bookings;
    selectedArtistId;
    selectedArtistName;
    isLoading = false;
    errorMessage;

    get isSearchDisabled() {
        return this.isLoading || this.searchKey.trim().length < 2;
    }

    get hasArtists() {
        return Array.isArray(this.artists) && this.artists.length > 0;
    }

    get artistCount() {
        return this.artists ? this.artists.length : 0;
    }

    get showNoArtists() {
        return !this.isLoading && Array.isArray(this.artists) && this.artists.length === 0;
    }

    get showNoBookings() {
        return !this.isLoading && Array.isArray(this.bookings) && this.bookings.length === 0;
    }

    get artistItems() {
        return (this.artists || []).map((art) => ({
            ...art,
            meta: [art.Genre__c, art.Artist_Type__c, art.Status__c].filter(Boolean).join(' · '),
            cssClass: art.Id === this.selectedArtistId ? 'artist-item selected' : 'artist-item'
        }));
    }

    get bookingItems() {
        return (this.bookings || []).map((book) => ({
            ...book,
            timeRange: this.formatTime(book.Start_Time__c) + ' - ' + this.formatTime(book.End_Time__c),
            badgeClass: STATUS_BADGE[book.Booking_Status__c] || 'badge'
        }));
    }

    handleInput(event) {
        this.searchKey = event.target.value || '';
    }

    handleKeyUp(event) {
        if (event.key === 'Enter' && !this.isSearchDisabled) {
            this.handleSearch();
        }
    }

    async handleSearch() {
        this.resetResults();
        this.lastSearch = this.searchKey.trim();
        this.isLoading = true;
        try {
            this.artists = await searchArtists({ searchTerm: this.lastSearch });
        } catch (error) {
            this.errorMessage = this.readError(error, 'Could not search artists.');
        } finally {
            this.isLoading = false;
        }
    }

    async handleArtistClick(event) {
        this.selectedArtistId = event.currentTarget.dataset.id;
        this.selectedArtistName = event.currentTarget.dataset.name;
        this.bookings = undefined;
        this.errorMessage = undefined;
        this.isLoading = true;
        try {
            this.bookings = await getArtistBookings({ artistId: this.selectedArtistId });
        } catch (error) {
            this.errorMessage = this.readError(error, 'Could not load the bookings.');
        } finally {
            this.isLoading = false;
        }
    }

    openBooking(event) {
        event.preventDefault();
        this[NavigationMixin.Navigate]({
            type: 'standard__recordPage',
            attributes: { recordId: event.currentTarget.dataset.id, actionName: 'view' }
        });
    }

    resetResults() {
        this.artists = undefined;
        this.bookings = undefined;
        this.selectedArtistId = undefined;
        this.selectedArtistName = undefined;
        this.errorMessage = undefined;
    }

    // Apex returns Time fields as milliseconds since midnight (or as "HH:mm:ss.SSSZ").
    formatTime(value) {
        if (value === undefined || value === null) {
            return '';
        }
        if (typeof value === 'number') {
            const totalMinutes = Math.floor(value / 60000);
            const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
            const mm = String(totalMinutes % 60).padStart(2, '0');
            return hh + ':' + mm;
        }
        return String(value).substring(0, 5);
    }

    readError(error, fallback) {
        const body = error && error.body;
        if (body && body.message) {
            return body.message;
        }
        if (Array.isArray(body) && body.length && body[0].message) {
            return body[0].message;
        }
        return fallback;
    }
}
