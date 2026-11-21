/**
 * Tests for ArtistController (used by the artistFinder LWC).
 * Positive: partial name match, bookings sorted by date.
 * Negative: blank / 1-letter search, no match, wildcard characters, null artist.
 */
@IsTest
private class ArtistControllerTest {

    @TestSetup
    static void setup() {
        List<Account> artists = new List<Account>{
            AmemiTestDataFactory.artist('Lilac Static', 'lilac@example.com'),
            AmemiTestDataFactory.artist('Paper Lanterns', 'paper@example.com'),
            AmemiTestDataFactory.artist('100% Rain', 'rain@example.com')
        };
        insert artists;
        insert new List<Booking__c>{
            AmemiTestDataFactory.booking(artists[0].Id, Date.today().addDays(5), 14, 16, 'Live Room'),
            AmemiTestDataFactory.booking(artists[0].Id, Date.today().addDays(2), 10, 12, 'Vocal Booth')
        };
    }

    @IsTest
    static void searchFindsPartialNameIgnoringCase() {
        List<Account> result = ArtistController.searchArtists('  static ');
        Assert.areEqual(1, result.size());
        Assert.areEqual('Lilac Static', result[0].Name);
    }

    @IsTest
    static void searchReturnsEmptyForBlankOrShortText() {
        Assert.areEqual(0, ArtistController.searchArtists(null).size());
        Assert.areEqual(0, ArtistController.searchArtists('   ').size());
        Assert.areEqual(0, ArtistController.searchArtists('L').size(), 'At least 2 characters are needed');
    }

    @IsTest
    static void searchReturnsEmptyWhenNoMatch() {
        Assert.areEqual(0, ArtistController.searchArtists('Nobody Here').size());
    }

    @IsTest
    static void wildcardCharactersAreTreatedAsText() {
        List<Account> result = ArtistController.searchArtists('0%');
        Assert.areEqual(1, result.size(), 'Only the artist whose name really contains "0%"');
        Assert.areEqual('100% Rain', result[0].Name);
        Assert.areEqual(0, ArtistController.searchArtists('__').size(), '"_" must not match any character');
    }

    @IsTest
    static void searchIsCappedAtMaxResults() {
        List<Account> many = new List<Account>();
        for (Integer i = 0; i < 15; i++) {
            many.add(AmemiTestDataFactory.artist('Echo Artist ' + i, 'echo' + i + '@example.com'));
        }
        insert many;
        Assert.areEqual(ArtistController.MAX_RESULTS, ArtistController.searchArtists('Echo').size());
    }

    @IsTest
    static void bookingsAreSortedByDate() {
        Id artistId = [SELECT Id FROM Account WHERE Name = 'Lilac Static'].Id;
        List<Booking__c> bookings = ArtistController.getArtistBookings(artistId);
        Assert.areEqual(2, bookings.size());
        Assert.isTrue(bookings[0].Studio_Date__c < bookings[1].Studio_Date__c, 'Soonest booking first');
    }

    @IsTest
    static void bookingsEmptyForNullOrArtistWithoutBookings() {
        Assert.areEqual(0, ArtistController.getArtistBookings(null).size());
        Id other = [SELECT Id FROM Account WHERE Name = 'Paper Lanterns'].Id;
        Assert.areEqual(0, ArtistController.getArtistBookings(other).size());
    }
}
