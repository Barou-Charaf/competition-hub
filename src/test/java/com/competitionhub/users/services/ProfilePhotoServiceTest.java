package com.competitionhub.users.services;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.competitionhub.exceptions.BadRequestException;
import com.competitionhub.exceptions.UnauthorizedException;
import com.competitionhub.organizationapplications.storage.PrivateDocumentStorage;
import com.competitionhub.users.entities.User;
import com.competitionhub.users.repositories.UserRepository;
import java.awt.image.BufferedImage;
import java.io.*;
import java.time.*;
import java.util.*;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.*;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

class ProfilePhotoServiceTest {
    private final UserRepository users = mock(UserRepository.class);
    private final PrivateDocumentStorage storage = mock(PrivateDocumentStorage.class);
    private final UUID id = UUID.randomUUID();
    private final Instant now = Instant.parse("2026-12-12T12:00:00Z");
    private final User user = User.createLocal("Athlete", "athlete@example.com", "hash", now.minusSeconds(60));
    private final ProfilePhotoService service = new ProfilePhotoService(users, storage, Clock.fixed(now, ZoneOffset.UTC));

    @BeforeEach void setUp() { when(users.findByIdWithPlatformRoles(id)).thenReturn(Optional.of(user)); }
    @AfterEach void cleanTransactions() { if (TransactionSynchronizationManager.isSynchronizationActive()) TransactionSynchronizationManager.clearSynchronization(); }
    private MockMultipartFile photo() throws IOException {
        var out = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(1024, 512, BufferedImage.TYPE_INT_RGB), "png", out);
        return new MockMultipartFile("file", "photo.png", "image/png", out.toByteArray());
    }

    @Test void normalizesAndResizesARealImageAndPreservesTheRestOfTheProfile() throws Exception {
        when(storage.store(any(), eq(".png"))).thenAnswer(call -> {
            var image = ImageIO.read((InputStream)call.getArgument(0));
            assertThat(image.getWidth()).isEqualTo(512);
            assertThat(image.getHeight()).isEqualTo(256);
            return "new.png";
        });
        var result = service.replace(id, photo());
        assertThat(result.hasProfilePhoto()).isTrue();
        assertThat(result.name()).isEqualTo("Athlete");
        assertThat(result.email()).isEqualTo("athlete@example.com");
        assertThat(result.updatedAt()).isEqualTo(now);
        assertThat(user.getProfilePhotoKey()).isEqualTo("new.png");
    }

    @Test void rejectsSpoofedAndOversizedImagesBeforeWritingStorage() {
        assertThatThrownBy(() -> service.replace(id, new MockMultipartFile("file", "fake.png", "image/png", "<svg>invalid</svg>".getBytes())))
                .isInstanceOf(BadRequestException.class);
        assertThatThrownBy(() -> service.replace(id, new MockMultipartFile("file", "huge.jpg", "image/jpeg", new byte[5 * 1024 * 1024 + 1])))
                .isInstanceOf(BadRequestException.class);
        verifyNoInteractions(storage);
    }

    @Test void keepsTheOldPhotoUntilCommitAndCleansNewFileOnRollback() throws Exception {
        user.updateProfilePhoto("old.png", now.minusSeconds(30));
        when(storage.store(any(), any())).thenReturn("new.png");
        TransactionSynchronizationManager.initSynchronization();
        service.replace(id, photo());
        verify(storage, never()).delete(any());
        for (var sync : TransactionSynchronizationManager.getSynchronizations()) sync.afterCompletion(TransactionSynchronization.STATUS_ROLLED_BACK);
        verify(storage).delete("new.png");
        verify(storage, never()).delete("old.png");
    }

    @Test void cleansReplacedPhotoOnlyAfterSuccessfulCommit() throws Exception {
        user.updateProfilePhoto("old.png", now.minusSeconds(30));
        when(storage.store(any(), any())).thenReturn("new.png");
        TransactionSynchronizationManager.initSynchronization();
        service.replace(id, photo());
        for (var sync : TransactionSynchronizationManager.getSynchronizations()) sync.afterCompletion(TransactionSynchronization.STATUS_COMMITTED);
        verify(storage).delete("old.png");
        verify(storage, never()).delete("new.png");
    }

    @Test void removesPhotoAndKeepsNameAndEmail() {
        user.updateProfilePhoto("old.png", now.minusSeconds(30));
        var result = service.remove(id);
        assertThat(result.hasProfilePhoto()).isFalse();
        assertThat(result.name()).isEqualTo("Athlete");
        verify(storage).delete("old.png");
    }

    @Test void disabledUsersCannotReadOrChangePhotos() throws Exception {
        user.disable(now);
        assertThatThrownBy(() -> service.content(id)).isInstanceOf(UnauthorizedException.class);
        var image = photo();
        assertThatThrownBy(() -> service.replace(id, image)).isInstanceOf(UnauthorizedException.class);
        assertThatThrownBy(() -> service.remove(id)).isInstanceOf(UnauthorizedException.class);
        verifyNoInteractions(storage);
    }
}
