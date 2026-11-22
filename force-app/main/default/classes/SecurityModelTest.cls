/**
 * Checks the Amemi CRM security model (stage 4) the way each persona sees it.
 * Positive: each profile can do its job.
 * Negative: each profile is blocked where it should be.
 * Sharing: A&R Managers can read bookings owned by Sales Managers (sharing rule),
 *          but not bookings owned by other users (Booking OWD is Private).
 */
@IsTest
private class SecurityModelTest {

    private static User makeUser(String profileName, String roleDevName, String alias) {
        Profile p = [SELECT Id FROM Profile WHERE Name = :profileName];
        UserRole r = [SELECT Id FROM UserRole WHERE DeveloperName = :roleDevName];
        String unique = alias + String.valueOf(Crypto.getRandomInteger()).replace('-', '');
        return new User(
            FirstName = 'Test', LastName = alias, Alias = alias.left(8),
            Username = unique + '@amemi.test', Email = alias + '@example.com',
            ProfileId = p.Id, UserRoleId = r.Id,
            TimeZoneSidKey = 'Asia/Jakarta', LocaleSidKey = 'en_US',
            EmailEncodingKey = 'UTF-8', LanguageLocaleKey = 'en_US'
        );
    }

    @IsTest
    static void studioManagerAccess() {
        User u = makeUser('Studio Manager', 'Studio_Manager', 'studio');
        insert u;
        System.runAs(u) {
            Assert.isTrue(Schema.sObjectType.Booking__c.isCreateable(), 'Studio Manager creates bookings');
            Assert.isTrue(Schema.sObjectType.Recording_Session__c.isUpdateable());
            Assert.isTrue(Schema.sObjectType.Song__c.isCreateable());
            Assert.isTrue(Schema.sObjectType.Account.isAccessible(), 'can read artists');
            Assert.isFalse(Schema.sObjectType.Account.isCreateable(), 'cannot create artists');
            Assert.isFalse(Schema.sObjectType.Booking__c.isDeletable(), 'cannot delete bookings');
        }
    }

    @IsTest
    static void arManagerAccess() {
        User u = makeUser('A&R Manager', 'AR_Manager', 'anr');
        insert u;
        System.runAs(u) {
            Assert.isTrue(Schema.sObjectType.Account.isCreateable(), 'A&R creates artists');
            Assert.isTrue(Schema.sObjectType.Album__c.isUpdateable());
            Assert.isTrue(Schema.sObjectType.Booking__c.isAccessible(), 'can read bookings');
            Assert.isFalse(Schema.sObjectType.Booking__c.isCreateable(), 'cannot create bookings');
            Assert.isFalse(Schema.sObjectType.Recording_Session__c.isUpdateable(), 'cannot edit sessions');
        }
    }

    @IsTest
    static void salesManagerAccessAndExtraPermissionSet() {
        User u = makeUser('Sales Manager', 'Sales_Manager', 'sales');
        insert u;
        System.runAs(u) {
            Assert.isTrue(Schema.sObjectType.Booking__c.isCreateable(), 'Sales creates bookings');
            Assert.isFalse(Schema.sObjectType.Song__c.isCreateable(), 'cannot create songs');
            Assert.isFalse(Schema.sObjectType.Recording_Session__c.isUpdateable(), 'profile alone: read only');
        }
        PermissionSet ps = [SELECT Id FROM PermissionSet WHERE Name = 'Extra_Permission_For_Sales_Manager'];
        insert new PermissionSetAssignment(AssigneeId = u.Id, PermissionSetId = ps.Id);
        System.runAs(u) {
            Assert.isTrue(Schema.sObjectType.Recording_Session__c.isUpdateable(), 'permission set adds edit');
            Assert.isTrue(Schema.sObjectType.Recording_Session__c.isDeletable(), 'permission set adds delete');
        }
    }

    @IsTest
    static void bookingSharingRuleAndPrivateOwd() {
        User sales = makeUser('Sales Manager', 'Sales_Manager', 'sales2');
        User anr = makeUser('A&R Manager', 'AR_Manager', 'anr2');
        User studio = makeUser('Studio Manager', 'Studio_Manager', 'studio2');
        // Setup objects (User) are inserted in their own runAs block to avoid MIXED_DML_OPERATION.
        System.runAs(new User(Id = UserInfo.getUserId())) {
            insert new List<User>{ sales, anr, studio };
        }

        Account artist = AmemiTestDataFactory.artist('Shared Artist', 'shared@example.com');
        insert artist;
        // Artists (Account) use the org default sharing, so every user can already read this artist.

        Booking__c salesBooking = AmemiTestDataFactory.booking(artist.Id, Date.today().addDays(3), 9, 10, 'Vocal Booth');
        Booking__c studioBooking = AmemiTestDataFactory.booking(artist.Id, Date.today().addDays(3), 13, 14, 'Live Room');
        System.runAs(sales) { insert salesBooking; }
        System.runAs(studio) { insert studioBooking; }

        System.runAs(anr) {
            Set<Id> visible = new Map<Id, Booking__c>([SELECT Id FROM Booking__c]).keySet();
            Assert.isTrue(visible.contains(salesBooking.Id), 'Sharing rule: A&R reads Sales Manager bookings');
            Assert.isFalse(visible.contains(studioBooking.Id), 'Private OWD: A&R cannot see the Studio Manager booking');
        }
    }
}
